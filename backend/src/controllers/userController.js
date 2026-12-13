import { User } from '../models/index.js';
import { AppError } from '../utils/AppError.js';

export async function getMyUserRecord(req, res) {
  res.json({
    success: true,
    user: req.user,
  });
}

export async function updateMyUserRecord(req, res, next) {
  try {
    const userRow = await User.findByPk(req.user.id);
    if (!userRow) {
      throw new AppError('User not found.', 404);
    }

    await userRow.update(req.validatedBody);

    res.json({
      success: true,
      message: 'User profile updated.',
      user: userRow.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}
