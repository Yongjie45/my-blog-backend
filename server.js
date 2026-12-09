const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken'); // 引入发门票工具
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// 连接数据库
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ 数据库连接成功！'))
  .catch((err) => console.error('❌ 数据库连接失败：', err));

// ==========================================
// 数据模型定义
// ==========================================
// 1. 用户模型
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
const User = mongoose.model('User', userSchema);

// 2. 文章模型
const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: String, default: '博主' },
  createdAt: { type: Date, default: Date.now }
});
const Post = mongoose.model('Post', postSchema);

// ==========================================
// 接口路由
// ==========================================

// 1. 注册接口 (你已经测过，保留)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ error: '用户名已存在' });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();
    res.status(201).json({ message: '注册成功！' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. 登录接口 (发通行证)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    // 找用户
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: '用户不存在' });

    // 比对密码
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: '密码错误' });

    // 生成 JWT（通行证），有效期 1 天
    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    res.json({ message: '登录成功', token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. 保安中间件 (查通行证)
const verifyToken = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).json({ error: '拒绝访问：缺少通行证' });

  const token = authHeader.split(' ')[1]; 
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; 
    next(); // 验签成功，放行
  } catch (err) {
    // 这次带了卧底字段，如果票不对，能立刻抓出来
    res.status(400).json({ error: '通行证无效', realReason: err.message });
  }
};

// 4. 发布文章接口 (必须带通行证)
app.post('/api/posts', verifyToken, async (req, res) => {
  try {
    const { title, content } = req.body;
    const newPost = new Post({ 
      title, 
      content, 
      author: req.user.username // 作者从门票里取
    });
    await newPost.save();
    res.status(201).json(newPost);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 5. 获取文章列表接口 (不需要通行证，谁都能看)
app.get('/api/posts', async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 });
  res.json(posts);
});
app.get('/', (req, res) => {
  res.send('博客后端 API 运行中...');
});


// 启动服务
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`博客后端跑在 http://localhost:${PORT}`);
});