const BlogModel = require('../models/BlogModel');

// Create a new blog post
exports.createBlogPost = async (req, res) => {
    const { title, bannerImage, content, author = "" } = req.body;

    let slug = title.toLowerCase().split(' ').join('-');
    slug = slug + '-' + Math.floor(Math.random() * 1000);


    if (!title || !content || !bannerImage) {
        return res
            .status(400)
            .json({ error: 'Please provide all required fields' });
    }

    try {
        const blogPost = new BlogModel({
            title,
            bannerImage,
            content,
            author,
            slug,
        });

        const savedBlogPost = await blogPost.save();
        res
            .status(201)
            .json({ message: 'Blog post created successfully', blogPost: savedBlogPost });
    } catch (error) {
        res
            .status(500)
            .json({ error: 'Error creating blog post', details: error.message });
    }
};

// Get all blog posts
exports.getAllBlogPosts = async (req, res) => {
    try {
        const blogPosts = await BlogModel.find();
        res.status(200).json({ blogPosts });
    } catch (error) {
        res.status(500).json({ error: 'An error occurred.', details: error.message });
    }
};


// Get a blog post by slug
exports.getBlogPostBySlug = async (req, res) => {
    const { slug } = req.params;

    try {
        const blogPost = await BlogModel.findOne({ slug });
        if (!blogPost) {
            return res.status(404).json({ error: 'Blog post not found' });
        }

        res.status(200).json({ blogPost });
    } catch (error) {
        res.status(500).json({ error: 'An error occurred.', details: error.message });
    }
};


// Update a blog post by ID
exports.updateBlogPost = async (req, res) => {
    const { id } = req.params;
    const { title, bannerImage, content, author } = req.body;

    try {
        const blogPost = await BlogModel.findByIdAndUpdate(
            id,
            { title, bannerImage, content, author },
            { new: true }
        );

        if (!blogPost) {
            return res.status(404).json({ error: 'Blog post not found' });
        }

        res.status(200).json({ message: 'Blog post updated successfully', blogPost });
    } catch (error) {
        res.status(500).json({ error: 'An error occurred.', details: error.message });
    }
};