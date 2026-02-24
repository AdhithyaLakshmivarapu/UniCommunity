const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models');
const AppError = require('../utils/AppError');

// Phase 3 – lazy-loaded admin log service
let adminLogService = null;
const getAdminLogService = () => {
  if (!adminLogService) adminLogService = require('./adminLogService');
  return adminLogService;
};

/**
 * Register a new user.
 * Students are auto-approved (active). Faculty accounts require admin approval (pending).
 * Users cannot register as admin — that role is only assignable by an existing admin.
 */
const register = async ({ name, email, password, role }) => {
  if (!name || !email || !password) {
    throw new AppError('Name, email, and password are required', 400, 'MISSING_FIELDS');
  }
  if (password.length < config.passwordMinLength) {
    throw new AppError(
      `Password must be at least ${config.passwordMinLength} characters`,
      400,
      'WEAK_PASSWORD'
    );
  }

  // Only student/faculty allowed during registration, default to student
  const allowedRoles = [config.roles.STUDENT, config.roles.FACULTY];
  const selectedRole = allowedRoles.includes(role) ? role : config.roles.STUDENT;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('Email already registered', 409, 'DUPLICATE_EMAIL');
  }

  // Faculty accounts start as pending; students are active immediately
  const initialStatus = selectedRole === config.roles.FACULTY
    ? config.userStatus.PENDING
    : config.userStatus.ACTIVE;

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash: password, // pre-save hook hashes this
    role: selectedRole,
    status: initialStatus,
  });

  // Only issue token for active accounts
  if (initialStatus === config.userStatus.PENDING) {
    return { user, token: null, pending: true };
  }

  const token = generateToken(user);
  return { user, token, pending: false };
};

/**
 * Login an existing user.
 */
const login = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400, 'MISSING_FIELDS');
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  // Pending faculty — let them know their account is awaiting approval
  if (user.status === config.userStatus.PENDING) {
    throw new AppError(
      'Your faculty account is pending admin approval. Please wait for approval.',
      403,
      'ACCOUNT_PENDING'
    );
  }

  if (user.status !== config.userStatus.ACTIVE) {
    throw new AppError(`Account is ${user.status}`, 403, 'ACCOUNT_INACTIVE');
  }

  const token = generateToken(user);
  return { user, token };
};

/**
 * Get user profile by ID.
 */
const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  return user;
};

/**
 * Admin: change user role.
 */
const changeUserRole = async (targetUserId, newRole, requesterId) => {
  if (targetUserId === requesterId) {
    throw new AppError('Cannot change own role', 400, 'SELF_ROLE_CHANGE');
  }
  if (!Object.values(config.roles).includes(newRole)) {
    throw new AppError('Invalid role', 400, 'INVALID_ROLE');
  }
  const user = await User.findByIdAndUpdate(
    targetUserId,
    { role: newRole },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Phase 3 – log admin action (fire-and-forget)
  getAdminLogService().log({
    adminId: requesterId,
    action: 'user:changeRole',
    targetType: 'user',
    targetId: targetUserId,
    details: `Changed role to ${newRole}`,
  }).catch(() => {});

  return user;
};

/**
 * Admin: change user status (suspend/ban/activate).
 */
const changeUserStatus = async (targetUserId, newStatus, requesterId) => {
  if (targetUserId === requesterId) {
    throw new AppError('Cannot change own status', 400, 'SELF_STATUS_CHANGE');
  }
  if (!Object.values(config.userStatus).includes(newStatus)) {
    throw new AppError('Invalid status', 400, 'INVALID_STATUS');
  }
  const user = await User.findByIdAndUpdate(
    targetUserId,
    { status: newStatus },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Phase 3 – log admin action (fire-and-forget)
  getAdminLogService().log({
    adminId: requesterId,
    action: 'user:changeStatus',
    targetType: 'user',
    targetId: targetUserId,
    details: `Changed status to ${newStatus}`,
  }).catch(() => {});

  return user;
};

/**
 * Admin: approve a pending faculty account.
 */
const approveUser = async (targetUserId, requesterId) => {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  if (user.status !== config.userStatus.PENDING) {
    throw new AppError('User is not pending approval', 400, 'NOT_PENDING');
  }
  user.status = config.userStatus.ACTIVE;
  await user.save();

  // Log admin action
  getAdminLogService().log({
    adminId: requesterId,
    action: 'user:approve',
    targetType: 'user',
    targetId: targetUserId,
    details: `Approved faculty account: ${user.name} (${user.email})`,
  }).catch(() => {});

  return user;
};

/**
 * Admin: reject a pending faculty account (delete it).
 */
const rejectUser = async (targetUserId, requesterId) => {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  if (user.status !== config.userStatus.PENDING) {
    throw new AppError('User is not pending approval', 400, 'NOT_PENDING');
  }
  await User.findByIdAndDelete(targetUserId);

  // Log admin action
  getAdminLogService().log({
    adminId: requesterId,
    action: 'user:reject',
    targetType: 'user',
    targetId: targetUserId,
    details: `Rejected faculty account: ${user.name} (${user.email})`,
  }).catch(() => {});

  return { message: 'User registration rejected and removed' };
};

/**
 * Admin: list pending approval requests.
 */
const listPendingUsers = async () => {
  const users = await User.find({ status: config.userStatus.PENDING })
    .sort({ createdAt: 1 });
  return users;
};

function generateToken(user) {
  return jwt.sign(
    { userId: user._id, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiry }
  );
}

module.exports = {
  register,
  login,
  getProfile,
  changeUserRole,
  changeUserStatus,
  approveUser,
  rejectUser,
  listPendingUsers,
};
