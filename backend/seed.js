import bcrypt from 'bcryptjs';
import sequelize from './src/config/database.js';
import { User, Product } from './src/models/index.js';

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Sync database
    await sequelize.sync({ force: true });
    console.log('✅ Database synced');

    // Create Admin User
    const hashedPassword = await bcrypt.hash('karbala1214', 10);
    await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin'
    });
    console.log('✅ Admin user created');

    // Create Second Admin User
    const adminPassword = await bcrypt.hash('admin', 10);
    await User.create({
      name: 'Administrator',
      email: 'admin@admin.com',
      password: adminPassword,
      role: 'admin'
    });
    console.log('✅ Second admin user created');

    // Create Sample User
    const userPassword = await bcrypt.hash('user123', 10);
    await User.create({
      name: 'John Doe',
      email: 'user@example.com',
      password: userPassword,
      role: 'user'
    });
    console.log('✅ Sample user created');

    // Create Sample Products
    const products = [
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'Premium quality wireless headphones with active noise cancellation, 30-hour battery life, and premium sound quality.',
        price: 99.99,
        category: 'Electronics',
        stock: 50,
        brand: 'AudioPro',
        isFeatured: true,
        rating: 4.5,
        numReviews: 120,
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'
      },
      {
        name: 'Smart Fitness Watch',
        description: 'Track your fitness goals with heart rate monitoring, GPS, sleep tracking, and 50+ workout modes.',
        price: 199.99,
        category: 'Electronics',
        stock: 30,
        brand: 'TechFit',
        isFeatured: true,
        rating: 4.7,
        numReviews: 89,
        image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'
      },
      {
        name: 'Professional Running Shoes',
        description: 'Lightweight running shoes with advanced cushioning technology for maximum comfort and performance.',
        price: 79.99,
        category: 'Sports',
        stock: 100,
        brand: 'SportMax',
        isFeatured: false,
        rating: 4.3,
        numReviews: 156,
        image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'
      },
      {
        name: 'Premium Laptop Backpack',
        description: 'Durable laptop backpack with multiple compartments, USB charging port, and water-resistant material.',
        price: 49.99,
        category: 'Accessories',
        stock: 75,
        brand: 'BagCo',
        isFeatured: false,
        rating: 4.1,
        numReviews: 64,
        image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400'
      },
      {
        name: 'Yoga Exercise Mat',
        description: 'Non-slip, eco-friendly yoga mat with extra cushioning for comfortable workouts and meditation.',
        price: 29.99,
        category: 'Sports',
        stock: 120,
        brand: 'YogaLife',
        isFeatured: false,
        rating: 4.6,
        numReviews: 203,
        image_url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400'
      },
      {
        name: 'Portable Bluetooth Speaker',
        description: 'Waterproof portable speaker with 360° sound, 24-hour battery, and deep bass.',
        price: 69.99,
        category: 'Electronics',
        stock: 60,
        brand: 'SoundWave',
        isFeatured: true,
        rating: 4.4,
        numReviews: 91,
        image_url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400'
      },
      {
        name: 'Stainless Steel Water Bottle',
        description: 'Insulated water bottle keeps drinks cold for 24h or hot for 12h. BPA-free and leak-proof.',
        price: 24.99,
        category: 'Accessories',
        stock: 150,
        brand: 'HydraMax',
        isFeatured: false,
        rating: 4.8,
        numReviews: 312,
        image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'
      },
      {
        name: 'Wireless Gaming Mouse',
        description: 'High-precision gaming mouse with customizable RGB, 16000 DPI, and programmable buttons.',
        price: 59.99,
        category: 'Electronics',
        stock: 45,
        brand: 'GameTech',
        isFeatured: true,
        rating: 4.5,
        numReviews: 78,
        image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400'
      },
      {
        name: 'Resistance Bands Set',
        description: 'Complete set of 5 resistance bands with different levels for strength training and stretching.',
        price: 19.99,
        category: 'Sports',
        stock: 200,
        brand: 'FitnessPro',
        isFeatured: false,
        rating: 4.2,
        numReviews: 145,
        image_url: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=400'
      },
      {
        name: 'Minimalist Leather Wallet',
        description: 'Slim leather wallet with RFID blocking technology. Holds up to 8 cards and cash.',
        price: 34.99,
        category: 'Accessories',
        stock: 85,
        brand: 'LeatherCraft',
        isFeatured: false,
        rating: 4.7,
        numReviews: 167,
        image_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400'
      },
      {
        name: 'USB-C Fast Charger',
        description: '65W USB-C fast charger compatible with laptops, tablets, and smartphones. Compact design.',
        price: 39.99,
        category: 'Electronics',
        stock: 110,
        brand: 'PowerPlus',
        isFeatured: false,
        rating: 4.6,
        numReviews: 94,
        image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400'
      },
      {
        name: 'Adjustable Dumbbell Set',
        description: 'Space-saving adjustable dumbbells, 5-25 lbs per hand. Perfect for home workouts.',
        price: 149.99,
        category: 'Sports',
        stock: 25,
        brand: 'IronFit',
        isFeatured: true,
        rating: 4.9,
        numReviews: 56,
        image_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400'
      }
    ];

    await Product.bulkCreate(products);
    console.log('✅ Sample products created');

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📝 Login Credentials:');
    console.log('Admin 1:');
    console.log('  Email: admin@example.com');
    console.log('  Password: karbala1214');
    console.log('\nAdmin 2:');
    console.log('  Email: admin@admin.com');
    console.log('  Password: admin');
    console.log('\nUser:');
    console.log('  Email: user@example.com');
    console.log('  Password: user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
