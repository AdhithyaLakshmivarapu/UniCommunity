const ROLE_STYLES = {
  admin: {
    bg: 'bg-gradient-to-r from-rose-500 to-pink-500',
    text: 'text-white',
    glow: 'shadow-[0_2px_8px_rgba(244,63,94,0.3)]',
  },
  faculty: {
    bg: 'bg-gradient-to-r from-violet-500 to-purple-500',
    text: 'text-white',
    glow: 'shadow-[0_2px_8px_rgba(139,92,246,0.3)]',
  },
  student: {
    bg: 'bg-gradient-to-r from-indigo-400 to-blue-400',
    text: 'text-white',
    glow: 'shadow-[0_2px_8px_rgba(99,102,241,0.2)]',
  },
};

export default function RoleBadge({ role }) {
  const style = ROLE_STYLES[role] || ROLE_STYLES.student;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${style.bg} ${style.text} ${style.glow}`}>
      {role}
    </span>
  );
}
