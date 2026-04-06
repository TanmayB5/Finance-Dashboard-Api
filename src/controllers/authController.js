const { register, login } = require('../services/authService');
const { registerSchema, loginSchema } = require('../validations/auth');

const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = registerSchema.parse(req.body);
    const user = await register(name, email, password, role);
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await login(email, password);
    res.json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { registerUser, loginUser };