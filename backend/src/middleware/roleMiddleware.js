/**
 * Restricts route access to specific user roles ("citizen" or "organisation").
 */
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Only ${allowedRoles.join(' or ')} accounts can perform this action.`,
      });
    }

    next();
  };
}
