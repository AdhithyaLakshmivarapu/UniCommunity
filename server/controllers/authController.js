const authService = require('../services/authService');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const result = await authService.register({ name, email, password, role });
    
    if (result.pending) {
      return res.status(201).json({
        success: true,
        data: {
          user: result.user,
          token: null,
          pending: true,
          message: 'Faculty account created. Awaiting admin approval before you can sign in.',
        },
      });
    }

    res.status(201).json({ success: true, data: { user: result.user, token: result.token } });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login({ email, password });
    res.json({ success: true, data: { user, token } });
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};

const changeUserRole = async (req, res, next) => {
  try {
    const user = await authService.changeUserRole(
      req.params.userId,
      req.body.role,
      req.user.id
    );
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};

const changeUserStatus = async (req, res, next) => {
  try {
    const user = await authService.changeUserStatus(
      req.params.userId,
      req.body.status,
      req.user.id
    );
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};

const approveUser = async (req, res, next) => {
  try {
    const user = await authService.approveUser(req.params.userId, req.user.id);
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};

const rejectUser = async (req, res, next) => {
  try {
    const result = await authService.rejectUser(req.params.userId, req.user.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const listPending = async (req, res, next) => {
  try {
    const users = await authService.listPendingUsers();
    res.json({ success: true, data: { users } });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getProfile, changeUserRole, changeUserStatus, approveUser, rejectUser, listPending };
