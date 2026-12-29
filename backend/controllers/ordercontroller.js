const Cart = require('../models/Cart')
const Product = require('../models/Product')
const Order = require('../models/Order')
const mongoose = require('mongoose')

const createOrder = async (req,res) => {
    try{
        const userId = req.user.userId

        const { shippingAddress, paymentMethod } = req.body;

        if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone ||
            !shippingAddress.address || !shippingAddress.city || !shippingAddress.state || !shippingAddress.pincode) {
            return res.status(400).json({
                message: "Please provide complete shipping address"
            });
        }

        const allowedPaymentMethods = ["COD", "ONLINE"];

        if (!allowedPaymentMethods.includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }

        const getCartDet = await Cart.findOne({user:userId})
        if(!getCartDet || !getCartDet.items.length){
            return res.status(404).json({message:"Cart is empty"})
        }

        const orderItems = [];

        for (const each of getCartDet.items){
            const getProduct = await Product.findById(each.product)
            if(!getProduct){
                return res.status(404).json({message:"Product not found"})
            }
            if (!getProduct.isActive) {
                return res.status(400).json({
                message: `${getProduct.name} is currently unavailable`
                });
            }
            if(getProduct.price !== each.price){
                each.price = getProduct.price
            }

             orderItems.push({
                product: getProduct._id,
                productName: getProduct.name,
                quantity: each.quantity,
                price: getProduct.price
            });

        }

        await getCartDet.save()
        
        let totalPrice = getCartDet.items.reduce((total,item) => {
            return total+(item.quantity*item.price)
        },0)

        const newOrder = new Order({
            user: userId,
            items: orderItems,
            totalPrice,
            shippingAddress,
            paymentMethod
        });

        await newOrder.save();

        getCartDet.items = [];
        await getCartDet.save();

        return res.status(201).json({message:"Order Placed Successfully",order: newOrder})
    }
    catch(error){
        return res.status(500).json({
        message: "Internal server error",
        error: error.message
    });
    }
}

const getMyOrders = async (req,res) => {
    try{
        const userId = req.user.userId
        const getOrder = await Order.find({user:userId}).sort({createdAt:-1})
        if(!getOrder.length){
            return res.status(404).json({message:"Orders not found"})
        }
        return res.status(200).json({message:"Ordered details fetched Successfully",orders:getOrder})
    }
    catch(error){
        return res.status(500).json({message: "Internal server error",error: error.message});
    }
}

const getMyParticularOrderDet = async(req,res) => {
    try{
        const userId = req.user.userId
        const {orderId} = req.params
        if(!orderId){
            return res.status(400).json({message:"Missing Input Parameters"})
        }
        const getOrder = await Order.findOne({_id:orderId,user:userId}).select('items.productName items.quantity items.price totalPrice shippingAddress paymentMethod orderStatus createdAt')
        if(!getOrder){
            return res.status(404).json({message:"Order details not found"})
        }
        return res.status(200).json({message:"Order Details Fetched Successfully",orderDetails:getOrder})
    }
    catch(error){
        return res.status(500).json({message: "Internal server error",error: error.message });
    }
}

const cancelOrder = async(req,res) => {
    try{
        const userId = req.user.userId
        const {orderId} = req.params
        if(!orderId){
            return res.status(400).json({message:"Missing Input parameters"})
        }
        const getOrder = await Order.findOne({_id:orderId,user:userId})
        if(!getOrder){
            return res.status(404).json({message:"Order not found"})
        }
        if(['Shipped', 'Delivered'].includes(getOrder.orderStatus)){
            return res.status(400).json({message:`Order cannot get cancel, as it move to ${getOrder.orderStatus}`})
        }
        if(getOrder.orderStatus === 'Cancelled'){
            return res.status(400).json({message:'Order is already cancelled'})
        }
        getOrder.orderStatus = 'Cancelled'
        await getOrder.save()
        return res.status(200).json({message:"Order Cancelled Successfully"})

    }
    catch(error){
        return res.status(500).json({message: "Internal server error",error: error.message});
    }
}

const getAllUserOrders = async(req,res) => {
    try{
        let page_no = parseInt(req.query.page) || 1
        let limit_no = 5
        let skip_no = (page_no - 1)*limit_no

        let filter = {}

        if(req.query.user && !mongoose.Types.ObjectId.isValid(req.query.userId)){
            filter.user = req.query.user
        }

        const validStatuses = [
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled'
]

if(req.query.orderStatus && validStatuses.includes(req.query.orderStatus)){
    return res.status(400).json({message:"Invalid Order Status"})
}

        if(req.query.orderStatus){
            filter.orderStatus = req.query.orderStatus
        }

        if(req.query.paymentMethod){
            filter.paymentMethod = req.query.paymentMethod
        }

        if(page_no < 1){
            return res.status(400).json({message:"Invalid page number"})
        }

        let totalCount = await Order.countDocuments(filter)
        const getOrder = await Order.find(filter).populate('user','name email').sort({createdAt:-1}).skip(skip_no).limit(limit_no)

        return res.status(200).json({message:"Orders fetched successfully",orders:getOrder,totalCount})

    }
    catch(error){
        return res.status(500).json({message: "Internal server error",error: error.message});
    }
}

const getParticularOrderByAdmin = async(req,res) => {
    try{
       const {orderId} = req.params
        if(!orderId){
            return res.status(400).json({message:"Missing Input Parameters"})
        }
        if(!mongoose.Types.ObjectId.isValid(orderId)){
    return res.status(400).json({
        message: "Invalid Order ID"
    })
}
        const getOrder = await Order.findOne({_id:orderId}).populate('user','name email').select('items.productName items.quantity items.price totalPrice shippingAddress paymentMethod orderStatus paymentStatus createdAt')
        if(!getOrder){
            return res.status(404).json({message:"Order details not found"})
        }
        return res.status(200).json({message:"Order Details Fetched Successfully",orderDetails:getOrder})


    }
    catch(error){
        return res.status(500).json({message: "Internal server error",error: error.message});
    }
}

const updateOrderStatus = async(req,res) => {
    try{
        const {orderId} = req.params
        const {orderStatus} = req.body
        const getOrder = await Order.findById(orderId)
        if(!getOrder){
            return res.status(400).json({message:"Order details not found"})
        }
            if(!orderStatus){
        return res.status(400).json({
            message: "orderStatus is required"
        })
    }

        if(!getOrder){
            return res.status(404).json({
                message: "Order details not found"
            })
        }

        if(!['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].includes(orderStatus)){
            return res.status(400).json({message:"orderStatus is invalid"})
        }
            const allowedTransitions = {
            Pending: ['Confirmed', 'Cancelled'],
            Confirmed: ['Processing', 'Cancelled'],
            Processing: ['Shipped', 'Cancelled'],
            Shipped: ['Delivered'],
            Delivered: [],
            Cancelled: []
        }

    if(!allowedTransitions[getOrder.orderStatus].includes(orderStatus) ){
        return res.status(400).json({
        message: `Cannot change order status from ${getOrder.orderStatus} to ${orderStatus}`
    })
    }

    getOrder.orderStatus = orderStatus

await getOrder.save()

return res.status(200).json({
    message: "Order status updated successfully",
    order: getOrder
})

    }
    catch(error){
        return res.status(500).json({message: "Internal server error",error: error.message});
    }
}


module.exports = {createOrder,getMyOrders,getMyParticularOrderDet,cancelOrder,getAllUserOrders,getParticularOrderByAdmin,updateOrderStatus}