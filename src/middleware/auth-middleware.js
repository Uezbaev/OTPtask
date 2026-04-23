import jwt from 'jsonwebtoken';

const accessSecret = process.env.JWT_ACCESS_SECRET || 'access-secret';

export default function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'Access token missing' });
  }

  try {
    const userData = jwt.verify(token, accessSecret);
    req.user = userData;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}
