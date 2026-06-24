const User   = require('../models/User');
const ApiKey = require('../models/ApiKey');

const MASK = key => key.slice(0, 12) + '••••••••••••' + key.slice(-4);

// GET /api/admin/users — all users + key counts
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    const now   = new Date();

    // Aggregate key counts per user
    const counts = await ApiKey.aggregate([
      {
        $group: {
          _id:    '$userId',
          total:  { $sum: 1 },
          active: {
            $sum: {
              $cond: [{
                $and: [
                  { $eq: ['$isRevoked', false] },
                  { $gt: ['$expiresAt', now] },
                ],
              }, 1, 0],
            },
          },
        },
      },
    ]);

    const countMap = Object.fromEntries(counts.map(c => [c._id.toString(), c]));

    res.json({
      success: true,
      data: users.map(u => ({
        ...u.toObject(),
        totalKeys:  countMap[u._id.toString()]?.total  || 0,
        activeKeys: countMap[u._id.toString()]?.active || 0,
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/admin/keys — all keys with user info
const getKeys = async (req, res) => {
  try {
    const now  = new Date();
    const keys = await ApiKey.find().populate('userId', 'name email').sort({ createdAt: -1 });
    res.json({
      success: true,
      data: keys.map(k => ({
        id:        k._id,
        key:       MASK(k.key),
        label:     k.label,
        user:      k.userId,
        expiresAt: k.expiresAt,
        isRevoked: k.isRevoked,
        status:    k.isRevoked ? 'revoked' : now > k.expiresAt ? 'expired' : 'active',
        createdAt: k.createdAt,
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// DELETE /api/admin/keys/:id — revoke any key
const revokeKey = async (req, res) => {
  try {
    const k = await ApiKey.findById(req.params.id);
    if (!k) return res.status(404).json({ success: false, error: 'Key not found.' });
    k.isRevoked = true;
    await k.save();
    res.json({ success: true, message: 'Key revoked.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// DELETE /api/admin/users/:id — delete user + their keys
const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ success: false, error: 'Cannot delete yourself.' });
    }
    await ApiKey.deleteMany({ userId: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User and all their keys deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const now         = new Date();
    const totalUsers  = await User.countDocuments();
    const totalKeys   = await ApiKey.countDocuments();
    const activeKeys  = await ApiKey.countDocuments({ isRevoked: false, expiresAt: { $gt: now } });
    const revokedKeys = await ApiKey.countDocuments({ isRevoked: true });
    res.json({ success: true, data: { totalUsers, totalKeys, activeKeys, revokedKeys } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { getUsers, getKeys, revokeKey, deleteUser, getStats };
