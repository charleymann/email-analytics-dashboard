import { Request, Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

class UsersController {
  async getUsers(req: Request, res: Response) {
    try {
      const users = await User.findAll({
        order: [['createdAt', 'DESC']]
      });

      res.json({ users: users.map(u => u.toJSON()) });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async getUserById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({ user: user.toJSON() });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async createUser(req: Request, res: Response) {
    try {
      const { email, password, firstName, lastName, role } = req.body;

      if (!email || !password || !firstName || !lastName) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      const user = await User.create({
        email,
        password,
        firstName,
        lastName,
        role: role || 'analyst'
      });

      res.status(201).json({
        message: 'User created successfully',
        user: user.toJSON()
      });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async updateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { email, firstName, lastName, role, isActive } = req.body;

      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      if (email && email !== user.email) {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
          return res.status(400).json({ message: 'Email already in use' });
        }
      }

      await user.update({
        email: email || user.email,
        firstName: firstName || user.firstName,
        lastName: lastName || user.lastName,
        role: role || user.role,
        isActive: isActive !== undefined ? isActive : user.isActive
      });

      res.json({
        message: 'User updated successfully',
        user: user.toJSON()
      });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async deleteUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const currentUser = (req as AuthRequest).user;

      if (currentUser.id === parseInt(id)) {
        return res.status(400).json({ message: 'Cannot delete your own account' });
      }

      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      await user.destroy();

      res.json({ message: 'User deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async deactivateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      await user.update({ isActive: false });

      res.json({
        message: 'User deactivated successfully',
        user: user.toJSON()
      });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  async activateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const user = await User.findByPk(id);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      await user.update({ isActive: true });

      res.json({
        message: 'User activated successfully',
        user: user.toJSON()
      });
    } catch (error: any) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

export default new UsersController();
