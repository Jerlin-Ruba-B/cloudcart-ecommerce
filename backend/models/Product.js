
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    category: {
      type: String,
      required: true
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },

    image: {
      type: String
    },
    isActive: {
    type: Boolean,
    default: true
}
  },
  {
    timestamps: true
  }
);

productSchema.index(
  {name:1,index:1},{unique:true}
)

module.exports = mongoose.model('Product', productSchema);
