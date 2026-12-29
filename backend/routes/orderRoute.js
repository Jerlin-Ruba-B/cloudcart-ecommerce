const router = require('express').Router()
const {createOrder,getMyOrders,getMyParticularOrderDet,cancelOrder,getAllUserOrders,getParticularOrderByAdmin,updateOrderStatus} = require('../controllers/ordercontroller')
const authMiddleware = require("../middleware/authMiddleware")
const authorizeRoles = require("../middleware/roleMiddleware")

router.post('/createOrder',authMiddleware,authorizeRoles('customer'),createOrder)
router.get('/getMyOrders',authMiddleware,authorizeRoles('customer'),getMyOrders)
router.get('/getMyParticularOrderDet/:orderId',authMiddleware,authorizeRoles('customer'),getMyParticularOrderDet)
router.patch('/cancelOrder/:orderId',authMiddleware,authorizeRoles('customer'),cancelOrder)

//Admin
router.get('/admin/allOrders',authMiddleware,authorizeRoles('admin'),getAllUserOrders)
router.get('/admin/getParticularOrder/:orderId',authMiddleware,authorizeRoles('admin'),getParticularOrderByAdmin)
router.put('/admin/updateOrderStatus/:orderId',authMiddleware,authorizeRoles('admin'),updateOrderStatus)

module.exports = router
