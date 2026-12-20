// Host selection controls the web entry point. Auth and authorization remain
// with the API and existing account guards. Never infer a role from a query.
export function portalRole(host: string): 'member' | 'admin' | 'staff' {
  const name = host.toLowerCase().split(':')[0].replace(/\.$/, '');
  if (name === 'admin.vsykchits.in' || name === 'admin.localhost') return 'admin';
  if (name === 'staff.vsykchits.in' || name === 'staff.localhost') return 'staff';
  return 'member';
}
export function browserRole() {
  return portalRole(typeof window === 'undefined' ? '' : window.location.hostname);
}
