const CATEGORIES = [
  { id: 'all', label: 'All', icon: 'apps' as const },
  { id: 'Medical', label: 'Medical', icon: 'fitness' as const },
  { id: 'Career', label: 'Career', icon: 'briefcase' as const },
  { id: 'Business', label: 'Business', icon: 'trending-up' as const },
  { id: 'Finance', label: 'Finance', icon: 'cash' as const },
  { id: 'Legal', label: 'Legal', icon: 'shield-checkmark' as const },
  { id: 'Education', label: 'Education', icon: 'school' as const },
] as const;

export default CATEGORIES;
