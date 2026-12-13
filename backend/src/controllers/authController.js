import bcrypt from 'bcrypt';
import { Op } from 'sequelize';
import { sequelize } from '../config/database.js';
import { Organisation, User } from '../models/index.js';
import { generateToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import { revokeToken } from '../middleware/authMiddleware.js';

const SALT_ROUNDS = 10;

export async function registerCitizen(req, res, next) {
  try {
    const data = req.validatedBody;
    const emailLower = data.email.toLowerCase();

    const existing = await User.findOne({ where: { email: emailLower } });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
    const user = await User.create({
      fullName: data.fullName,
      email: emailLower,
      phone: data.phone,
      passwordHash,
      role: 'citizen',
      address: data.address,
      district: data.district,
      state: data.state,
    });

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    res.status(201).json({
      success: true,
      message: 'Citizen registered successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function loginCitizen(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const user = await User.scope('withPassword').findOne({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.role !== 'citizen') {
      throw new AppError(
        'This account belongs to an organisation. Please use Organisation Login.',
        403,
      );
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password.', 401);
    }

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    res.json({
      success: true,
      message: 'Citizen login successful.',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function registerOrganisation(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const data = req.validatedBody;
    const emailLower = data.officialEmail.toLowerCase();

    const existingUser = await User.findOne({ where: { email: emailLower } });
    const existingOrg = await Organisation.findOne({
      where: {
        [Op.or]: [
          { officialEmail: emailLower },
          { registrationId: data.registrationId },
        ],
      },
    });

    if (existingUser || existingOrg) {
      await transaction.rollback();
      throw new AppError(
        'An organisation with this email or registration ID already exists.',
        409,
      );
    }

    const organisation = await Organisation.create(
      {
        organisationName: data.organisationName,
        organisationType: data.organisationType,
        officialEmail: emailLower,
        contactNumber: data.contactNumber,
        registrationId: data.registrationId,
        address: data.address,
        district: data.district,
        state: data.state,
        accreditationDetails: data.accreditationDetails,
      },
      { transaction },
    );

    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
    const user = await User.create(
      {
        fullName: data.organisationName,
        email: emailLower,
        phone: data.contactNumber,
        passwordHash,
        role: 'organisation',
        organisationId: organisation.id,
        address: data.address,
        district: data.district,
        state: data.state,
      },
      { transaction },
    );

    await transaction.commit();

    const token = generateToken({
      userId: user.id,
      role: user.role,
      organisationId: organisation.id,
    });

    res.status(201).json({
      success: true,
      message: 'Organisation registered successfully.',
      token,
      user: user.toJSON(),
      organisation: organisation.toJSON(),
    });
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }
    next(error);
  }
}

export async function loginOrganisation(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const user = await User.scope('withPassword').findOne({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      throw new AppError('Invalid official email or password.', 401);
    }

    if (user.role !== 'organisation') {
      throw new AppError(
        'This account is a citizen account. Please use Citizen Login.',
        403,
      );
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new AppError('Invalid official email or password.', 401);
    }

    const organisation = user.organisationId
      ? await Organisation.findByPk(user.organisationId)
      : null;

    const token = generateToken({
      userId: user.id,
      role: user.role,
      organisationId: user.organisationId || null,
    });

    res.json({
      success: true,
      message: 'Organisation login successful.',
      token,
      user: user.toJSON(),
      organisation: organisation ? organisation.toJSON() : null,
    });
  } catch (error) {
    next(error);
  }
}

export async function getLoggedInProfile(req, res, next) {
  try {
    const organisation =
      req.user.role === 'organisation' && req.user.organisationId
        ? await Organisation.findByPk(req.user.organisationId)
        : null;

    res.json({
      success: true,
      user: req.user,
      ...(organisation ? { organisation: organisation.toJSON() } : {}),
    });
  } catch (error) {
    next(error);
  }
}

export async function updateLoggedInProfile(req, res, next) {
  try {
    const userRow = await User.findByPk(req.user.id);
    if (!userRow) {
      throw new AppError('User account not found.', 404);
    }

    await userRow.update(req.validatedBody);

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: userRow.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export function logoutUser(req, res) {
  revokeToken(req.token);
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
}
