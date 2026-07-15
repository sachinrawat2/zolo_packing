import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { sendSuccess, sendError } from '../utils/response.js';

// @desc    Get all products (with search, category, sorting, pagination)
// @route   GET /api/products
// @access  Public
export const getAllProducts = async (req, res, next) => {
  try {
    const { search, category, subcategory, sort, page = 1, limit = 12 } = req.query;

    const queryObj = {};

    // Search filter
    if (search) {
      queryObj.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Category / Subcategory filters
    if (category) queryObj.category = category;
    if (subcategory) queryObj.subcategory = subcategory;

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Sorting
    let sortObj = { createdAt: -1 }; // Default: Newest
    if (sort) {
      if (sort === 'rating') sortObj = { rating: -1 };
      else if (sort === 'bestseller') sortObj = { bestseller: -1 };
    }

    const totalProducts = await Product.countDocuments(queryObj);
    const products = await Product.find(queryObj)
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit));

    return sendSuccess(res, 'Products fetched successfully', {
      products,
      pagination: {
        totalItems: totalProducts,
        totalPages: Math.ceil(totalProducts / Number(limit)),
        currentPage: Number(page),
        limit: Number(limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) {
      return sendError(res, 'Product not found', 404);
    }
    return sendSuccess(res, 'Product fetched successfully', product);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found', 404);
    }
    return sendSuccess(res, 'Product fetched successfully', product);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res, next) => {
  try {
    const { name, category, description } = req.body;

    // Auto-generate slug if not provided
    let slug = req.body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    // Check slug collision
    const slugExists = await Product.findOne({ slug });
    if (slugExists) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const productData = {
      ...req.body,
      slug,
      image: req.file ? `/uploads/${req.file.filename}` : req.body.image
    };

    const product = await Product.create(productData);

    // Increment category product count
    await Category.updateOne({ slug: category }, { $inc: { count: 1 } });
    if (req.body.subcategory) {
      await Category.updateOne(
        { slug: category, 'subcategories.slug': req.body.subcategory },
        { $inc: { 'subcategories.$.count': 1 } }
      );
    }

    return sendSuccess(res, 'Product created successfully', product, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    const updateData = { ...req.body };
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    // If category changed, update counts
    if (req.body.category && req.body.category !== product.category) {
      await Category.updateOne({ slug: product.category }, { $inc: { count: -1 } });
      await Category.updateOne({ slug: req.body.category }, { $inc: { count: 1 } });
    }

    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true });
    return sendSuccess(res, 'Product updated successfully', updatedProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    await Product.findByIdAndDelete(req.params.id);

    // Decrement category count
    await Category.updateOne({ slug: product.category }, { $inc: { count: -1 } });

    return sendSuccess(res, 'Product deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get all categories
// @route   GET /api/products/categories
// @access  Public
export const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();
    return sendSuccess(res, 'Categories fetched successfully', categories);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a category
// @route   POST /api/products/categories
// @access  Private/Admin
export const createCategory = async (req, res, next) => {
  try {
    const { name, id, slug, icon } = req.body;
    
    const categoryExists = await Category.findOne({ slug });
    if (categoryExists) {
      return sendError(res, 'Category already exists', 400);
    }

    const category = await Category.create({
      id: id || slug,
      name,
      slug,
      icon,
      subcategories: req.body.subcategories || []
    });

    return sendSuccess(res, 'Category created successfully', category, 201);
  } catch (error) {
    next(error);
  }
};
