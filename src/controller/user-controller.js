import userService from '../service/user-service.js';

class UserController {
  async register(req, res) {
    try {
      const { email, password, name } = req.body;
      const userData = await userService.register({ email, password, name });
      res.cookie('refreshToken', userData.refreshToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      });
      return res.json(userData);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const userData = await userService.login({ email, password });
      if (userData.requiresTwoFactor) {
        return res.json(userData);
      }

      res.cookie('refreshToken', userData.refreshToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      });
      return res.json(userData);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  async verifyTwoFactor(req, res) {
    try {
      const { userId, code } = req.body;
      const userData = await userService.verifyTwoFactor({ userId, code });
      res.cookie('refreshToken', userData.refreshToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      });
      return res.json(userData);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  async logout(req, res) {
    try {
      const { refreshToken } = req.cookies;
      await userService.logout(refreshToken);
      res.clearCookie('refreshToken');
      return res.json({ message: 'Logged out successfully' });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  async refresh(req, res) {
    try {
      const { refreshToken } = req.cookies;
      const userData = await userService.refresh(refreshToken);
      res.cookie('refreshToken', userData.refreshToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      });
      return res.json(userData);
    } catch (error) {
      return res.status(401).json({ message: error.message });
    }
  }

  async getUsers(req, res) {
    try {
      const users = await userService.getAllUsers();
      return res.json(users);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  async sendOtp(req, res) {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: 'Email is required' });
      }
      const result = await userService.sendOtpCode(email);
      return res.json(result);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  async verifyOtp(req, res) {
    try {
      const { email, code } = req.body;
      if (!email || !code) {
        return res.status(400).json({ message: 'Email and code are required' });
      }
      const result = await userService.verifyOtpCode(email, code);
      return res.json(result);
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
}

export default new UserController();
