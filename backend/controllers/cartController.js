
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const addToCart = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { productId, quantity = 1 } = req.body;

    // Validate quantity
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a positive integer"
      });
    }

    // Check whether product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    // Find user's cart or create one
    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      cart = new Cart({
        user: userId,
        items: []
      });
    }

    // Check whether product already exists in cart
    const existingItem = cart.items.find(
      item => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        product: productId,
        quantity,
        price: product.price
      });
    }

    await cart.save();

    return res.status(200).json({
      message: "Product added to cart successfully",
      cart
    });

  } catch (error) {
    return res.status(500).json({
      message: "Failed to add product to cart",
      error: error.message
    });
  }
};


const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user.userId
    }).populate('items.product');


    if (!cart) {
      return res.status(200).json({
        success: true,
        message: 'Cart is empty',
        cart: {
          items: [],
          totalPrice: 0
        }
      });
    }

    const totalPrice = cart.items.reduce((total, item) => {
      return total + (item.quantity * item.product.price);
    }, 0);

    res.status(200).json({
      success: true,
      cart,
      totalPrice
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const updateCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId, quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        const getCartDet = await Cart.findOne({
            user: userId
        });

        if (!getCartDet) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const existingItem = getCartDet.items.find(
            item => item.product.toString() === productId
        );

        if (!existingItem) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        existingItem.quantity = quantity;

        await getCartDet.save();

        return res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully",
            cart: getCartDet
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update cart",
            error: error.message
        });
    }
};

const removeCartItem = async (req,res) => {
    try{
        const userId = req.user.userId
        const productId = req.body.productId

        const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    const cart = await Cart.findOne({user:userId})
    if(!cart){
        return res.status(404).json({
            message:"Cart is empty"
        })
    }

    const filteredlist = cart.items.filter((item => item.product.toString() !== productId))

    if (filteredlist.length === cart.items.length) {
    return res.status(404).json({
        message: "Product not found in cart"
    });
}

    cart.items = filteredlist

    await cart.save()

    return res.status(200).json({message:"Item removed successfully"})

    }
    catch(error){
        return res.status(500).json({
      message: "Failed to remove item from cart",
      error: error.message
    });
    }
}

const clearCart = async(req,res) => {
    try{
        const userId = req.user.userId
        const cart = await Cart.findOne({user:userId})
        if(!cart){
            return res.status(404).json({message:"Cart is not found"})
        }
        if(!cart.items.length || cart.items.length === 0){
            return res.status(200).json({message:"Cart is already empty"})
        }
        cart.items = []
        await cart.save()
        return res.status(200).send({success:true,message:"Cart is Cleared"})
    }
    catch(error){
         return res.status(500).json({
            success: false,
            message: "Failed to clear cart",
            error: error.message
        });
    }
}


module.exports = { addToCart,getCart,updateCart,clearCart,removeCartItem };
