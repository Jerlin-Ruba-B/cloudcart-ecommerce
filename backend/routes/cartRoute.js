const router = require('express').Router()
const authMiddleware = require('../middleware/authMiddleware')
const authorizeRoles = require('../middleware/roleMiddleware') 

const {addToCart,getCart,updateCart,clearCart,removeCartItem} = require('../controllers/cartController')


router.get('/getCart',authMiddleware,authorizeRoles("customer"),getCart)

//AddToCart
router.post('/addToCart',authMiddleware,authorizeRoles("customer"),addToCart)

//Update Cart
router.put('/updateCart',authMiddleware,authorizeRoles("customer"),updateCart)

//Remove Cart Item
router.put('/removeCartItem',authMiddleware,authorizeRoles("customer"),removeCartItem)

//Clear Cart
router.delete('/clearCart',authMiddleware,authorizeRoles("customer"),clearCart)

module.exports = router