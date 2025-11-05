// seeders/databaseSeeder.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../models');

// بيانات وهمية للمطاعم
const restaurantsData = [
  {
    restaurant_name: 'مطعم الأصالة',
    owner_name: 'خالد السعيد',
    phone: '0551111111',
    email: 'asala@restaurant.com',
    address: 'الرياض، حي العليا، شارع التحلية',
    latitude: 24.7136,
    longitude: 46.6753,
    is_open: true,
    is_approved: true,
    opening_time: '08:00:00',
    closing_time: '23:00:00',
    delivery_time: 30,
    minimum_order: 20.00,
    rating_average: 4.5,
    total_ratings: 150
  },
  {
    restaurant_name: 'برجر هاوس',
    owner_name: 'أحمد محمد',
    phone: '0552222222',
    email: 'burger@restaurant.com',
    address: 'الرياض، حي النخيل، طريق الملك فهد',
    latitude: 24.7244,
    longitude: 46.6844,
    is_open: true,
    is_approved: true,
    opening_time: '10:00:00',
    closing_time: '02:00:00',
    delivery_time: 25,
    minimum_order: 15.00,
    rating_average: 4.8,
    total_ratings: 230
  },
  {
    restaurant_name: 'بيتزا رويال',
    owner_name: 'عمر الخالدي',
    phone: '0553333333',
    email: 'pizza@restaurant.com',
    address: 'الرياض، حي الملقا، شارع العروبة',
    latitude: 24.7455,
    longitude: 46.6554,
    is_open: true,
    is_approved: true,
    opening_time: '11:00:00',
    closing_time: '01:00:00',
    delivery_time: 35,
    minimum_order: 25.00,
    rating_average: 4.3,
    total_ratings: 180
  },
  {
    restaurant_name: 'مطعم المذاق الشرقي',
    owner_name: 'سعيد الأحمدي',
    phone: '0554444444',
    email: 'eastern@restaurant.com',
    address: 'الرياض، حي الربوة، طريق الأمير سلطان',
    latitude: 24.6978,
    longitude: 46.6722,
    is_open: true,
    is_approved: true,
    opening_time: '07:00:00',
    closing_time: '22:00:00',
    delivery_time: 40,
    minimum_order: 30.00,
    rating_average: 4.7,
    total_ratings: 200
  },
  {
    restaurant_name: 'مطبخ البحر',
    owner_name: 'ناصر العتيبي',
    phone: '0555555555',
    email: 'seafood@restaurant.com',
    address: 'الرياض، حي الياسمين، شارع الورود',
    latitude: 24.7789,
    longitude: 46.7012,
    is_open: true,
    is_approved: true,
    opening_time: '12:00:00',
    closing_time: '00:00:00',
    delivery_time: 45,
    minimum_order: 35.00,
    rating_average: 4.6,
    total_ratings: 175
  }
];

// بيانات الأطباق لكل مطعم
const menuItemsData = {
  1: [ // مطعم الأصالة
    { item_name: 'كبسة لحم', description: 'كبسة لحم بخاري مع الأرز البسمتي', price: 45.00, preparation_time: 30, is_available: true },
    { item_name: 'مندي دجاج', description: 'مندي دجاج مع الأرز والصلصة', price: 38.00, preparation_time: 35, is_available: true },
    { item_name: 'مظبي لحم', description: 'مظبي لحم طازج مع الخضار', price: 50.00, preparation_time: 40, is_available: true },
    { item_name: 'شاورما عربي', description: 'شاورما لحم أو دجاج مع الخبز', price: 18.00, preparation_time: 15, is_available: true },
    { item_name: 'حمص بالطحينة', description: 'حمص طازج مع زيت الزيتون', price: 12.00, preparation_time: 10, is_available: true },
    { item_name: 'متبل', description: 'بابا غنوج طازج', price: 12.00, preparation_time: 10, is_available: true },
    { item_name: 'فتوش', description: 'سلطة فتوش مع الخبز المحمص', price: 15.00, preparation_time: 10, is_available: true },
    { item_name: 'تبولة', description: 'تبولة لبنانية أصيلة', price: 14.00, preparation_time: 10, is_available: true },
    { item_name: 'عصير برتقال طازج', description: 'عصير برتقال طبيعي', price: 10.00, preparation_time: 5, is_available: true },
    { item_name: 'شاي أخضر', description: 'شاي أخضر بالنعناع', price: 8.00, preparation_time: 5, is_available: true }
  ],
  2: [ // برجر هاوس
    { item_name: 'برجر لحم كلاسيك', description: 'برجر لحم مع الجبن والخضار', price: 28.00, preparation_time: 15, is_available: true },
    { item_name: 'برجر دجاج مقرمش', description: 'برجر دجاج مقلي مقرمش', price: 25.00, preparation_time: 15, is_available: true },
    { item_name: 'برجر دبل تشيز', description: 'برجر مع طبقتين جبن', price: 35.00, preparation_time: 18, is_available: true },
    { item_name: 'برجر مشروم', description: 'برجر مع فطر وجبن سويسري', price: 32.00, preparation_time: 20, is_available: true },
    { item_name: 'بطاطس مقلية', description: 'بطاطس مقرمشة مع الصوصات', price: 12.00, preparation_time: 10, is_available: true },
    { item_name: 'أصابع الموزاريلا', description: 'جبنة موزاريلا مقلية', price: 15.00, preparation_time: 12, is_available: true },
    { item_name: 'أجنحة دجاج حارة', description: 'أجنحة دجاج بالصوص الحار', price: 22.00, preparation_time: 18, is_available: true },
    { item_name: 'سلطة سيزر', description: 'سلطة سيزر مع الدجاج', price: 18.00, preparation_time: 10, is_available: true },
    { item_name: 'كوكتيل فواكه', description: 'عصير فواكه طبيعي', price: 15.00, preparation_time: 8, is_available: true },
    { item_name: 'ميلك شيك فانيليا', description: 'ميلك شيك فانيليا بالآيس كريم', price: 18.00, preparation_time: 8, is_available: true }
  ],
  3: [ // بيتزا رويال
    { item_name: 'بيتزا مارجريتا', description: 'بيتزا بالجبن والطماطم', price: 35.00, preparation_time: 20, is_available: true },
    { item_name: 'بيتزا بيبروني', description: 'بيتزا مع شرائح البيبروني', price: 42.00, preparation_time: 22, is_available: true },
    { item_name: 'بيتزا سوبريم', description: 'بيتزا بجميع الإضافات', price: 48.00, preparation_time: 25, is_available: true },
    { item_name: 'بيتزا دجاج باربكيو', description: 'بيتزا دجاج مع صوص الباربكيو', price: 45.00, preparation_time: 23, is_available: true },
    { item_name: 'بيتزا الخضار', description: 'بيتزا نباتية بالخضار المشكلة', price: 38.00, preparation_time: 20, is_available: true },
    { item_name: 'باستا الفريدو', description: 'باستا بالصوص الأبيض', price: 32.00, preparation_time: 18, is_available: true },
    { item_name: 'باستا أرابياتا', description: 'باستا بالصوص الحار', price: 30.00, preparation_time: 18, is_available: true },
    { item_name: 'خبز الثوم', description: 'خبز بالثوم والزبدة', price: 12.00, preparation_time: 10, is_available: true },
    { item_name: 'سلطة يونانية', description: 'سلطة بالجبنة اليونانية', price: 16.00, preparation_time: 10, is_available: true },
    { item_name: 'بيبسي', description: 'مشروب غازي بارد', price: 6.00, preparation_time: 2, is_available: true }
  ],
  4: [ // المذاق الشرقي
    { item_name: 'كنافة نابلسية', description: 'كنافة بالجبن والقطر', price: 25.00, preparation_time: 15, is_available: true },
    { item_name: 'بقلاوة', description: 'حلى بقلاوة بالفستق', price: 20.00, preparation_time: 10, is_available: true },
    { item_name: 'محاشي ورق عنب', description: 'ورق عنب محشي بالأرز', price: 28.00, preparation_time: 35, is_available: true },
    { item_name: 'فلافل', description: 'فلافل طازج مع الطحينة', price: 15.00, preparation_time: 12, is_available: true },
    { item_name: 'مسخن دجاج', description: 'مسخن فلسطيني بالدجاج', price: 42.00, preparation_time: 30, is_available: true },
    { item_name: 'مجدرة', description: 'مجدرة بالأرز والعدس', price: 18.00, preparation_time: 25, is_available: true },
    { item_name: 'فتة الباذنجان', description: 'فتة بالباذنجان واللبن', price: 22.00, preparation_time: 20, is_available: true },
    { item_name: 'كباب حلبي', description: 'كباب مشوي على الفحم', price: 38.00, preparation_time: 25, is_available: true },
    { item_name: 'شاي بالحليب', description: 'شاي أسود بالحليب', price: 8.00, preparation_time: 5, is_available: true },
    { item_name: 'قهوة عربية', description: 'قهوة عربية أصيلة', price: 10.00, preparation_time: 8, is_available: true }
  ],
  5: [ // مطبخ البحر
    { item_name: 'سمك مشوي', description: 'سمك طازج مشوي على الفحم', price: 55.00, preparation_time: 30, is_available: true },
    { item_name: 'روبيان مقلي', description: 'روبيان جامبو مقرمش', price: 65.00, preparation_time: 20, is_available: true },
    { item_name: 'كابوريا محشية', description: 'كابوريا محشية بالأرز', price: 58.00, preparation_time: 35, is_available: true },
    { item_name: 'حبار مقلي', description: 'حلقات حبار مقرمشة', price: 48.00, preparation_time: 18, is_available: true },
    { item_name: 'صيادية سمك', description: 'أرز صيادية مع السمك', price: 52.00, preparation_time: 40, is_available: true },
    { item_name: 'سوشي ميكس', description: 'تشكيلة سوشي متنوعة', price: 75.00, preparation_time: 25, is_available: true },
    { item_name: 'شوربة سي فود', description: 'شوربة مأكولات بحرية', price: 28.00, preparation_time: 15, is_available: true },
    { item_name: 'سلطة تونة', description: 'سلطة تونة طازجة', price: 22.00, preparation_time: 10, is_available: true },
    { item_name: 'عصير ليمون نعناع', description: 'عصير ليمون طبيعي', price: 12.00, preparation_time: 5, is_available: true },
    { item_name: 'ماء معدني', description: 'ماء معدني بارد', price: 5.00, preparation_time: 2, is_available: true }
  ]
};

// بيانات المستخدمين
const usersData = [
  { phone: '0501111111', full_name: 'أحمد محمد السعيد', email: 'ahmad@test.com', role: 'customer', password: '123456' },
  { phone: '0502222222', full_name: 'فاطمة علي الأحمد', email: 'fatima@test.com', role: 'customer', password: '123456' },
  { phone: '0503333333', full_name: 'خالد عبدالله', email: 'khaled@test.com', role: 'customer', password: '123456' },
  { phone: '0504444444', full_name: 'نورة سعيد', email: 'noura@test.com', role: 'customer', password: '123456' },
  { phone: '0505555555', full_name: 'محمد أحمد', email: 'mohammed@test.com', role: 'customer', password: '123456' },
  { phone: '0506666666', full_name: 'سارة خالد', email: 'sarah@test.com', role: 'customer', password: '123456' },
  { phone: '0507777777', full_name: 'عبدالرحمن ناصر', email: 'abdulrahman@test.com', role: 'customer', password: '123456' },
  { phone: '0508888888', full_name: 'مريم عبدالله', email: 'maryam@test.com', role: 'customer', password: '123456' },
  { phone: '0509999999', full_name: 'يوسف محمد', email: 'yousef@test.com', role: 'customer', password: '123456' },
  { phone: '0500000000', full_name: 'ريم سعود', email: 'reem@test.com', role: 'customer', password: '123456' }
];

// بيانات السائقين
const driversData = [
  {
    full_name: 'محمد سالم السائق',
    phone: '0561111111',
    email: 'driver1@test.com',
    vehicle_type: 'motorcycle',
    vehicle_number: 'ABC-1234',
    license_number: '12345678',
    is_available: true,
    is_approved: true,
    rating_average: 4.7,
    total_ratings: 89,
    total_deliveries: 156,
    password: '123456'
  },
  {
    full_name: 'أحمد علي السائق',
    phone: '0562222222',
    email: 'driver2@test.com',
    vehicle_type: 'car',
    vehicle_number: 'XYZ-5678',
    license_number: '87654321',
    is_available: true,
    is_approved: true,
    rating_average: 4.5,
    total_ratings: 67,
    total_deliveries: 123,
    password: '123456'
  },
  {
    full_name: 'خالد محمد السائق',
    phone: '0563333333',
    email: 'driver3@test.com',
    vehicle_type: 'motorcycle',
    vehicle_number: 'DEF-9012',
    license_number: '11223344',
    is_available: false,
    is_approved: true,
    rating_average: 4.8,
    total_ratings: 102,
    total_deliveries: 189,
    password: '123456'
  },
  {
    full_name: 'سعيد عبدالله السائق',
    phone: '0564444444',
    email: 'driver4@test.com',
    vehicle_type: 'bicycle',
    vehicle_number: 'GHI-3456',
    license_number: '55667788',
    is_available: true,
    is_approved: true,
    rating_average: 4.6,
    total_ratings: 45,
    total_deliveries: 78,
    password: '123456'
  },
  {
    full_name: 'ناصر سعود السائق',
    phone: '0565555555',
    email: 'driver5@test.com',
    vehicle_type: 'car',
    vehicle_number: 'JKL-7890',
    license_number: '99887766',
    is_available: true,
    is_approved: true,
    rating_average: 4.9,
    total_ratings: 134,
    total_deliveries: 234,
    password: '123456'
  }
];

// بيانات المناطق
const deliveryAreasData = [
  { area_name: 'حي العليا', city: 'الرياض', delivery_fee: 10.00, is_active: true },
  { area_name: 'حي النخيل', city: 'الرياض', delivery_fee: 8.00, is_active: true },
  { area_name: 'حي الملقا', city: 'الرياض', delivery_fee: 12.00, is_active: true },
  { area_name: 'حي الربوة', city: 'الرياض', delivery_fee: 15.00, is_active: true },
  { area_name: 'حي الياسمين', city: 'الرياض', delivery_fee: 18.00, is_active: true },
  { area_name: 'حي الملز', city: 'الرياض', delivery_fee: 10.00, is_active: true },
  { area_name: 'حي السليمانية', city: 'الرياض', delivery_fee: 12.00, is_active: true },
  { area_name: 'حي العقيق', city: 'الرياض', delivery_fee: 14.00, is_active: true }
];

// دالة Seed رئيسية
const seedDatabase = async () => {
  try {
    console.log('🌱 بدء عملية Seeding...\n');

    // 1. حذف البيانات القديمة
    console.log('🗑️  حذف البيانات القديمة...');
    await db.Rating.destroy({ where: {}, force: true });
    await db.OrderItem.destroy({ where: {}, force: true });
    await db.Order.destroy({ where: {}, force: true });
    await db.Payment.destroy({ where: {}, force: true });
    await db.Notification.destroy({ where: {}, force: true });
    await db.MenuItem.destroy({ where: {}, force: true });
    await db.Restaurant.destroy({ where: {}, force: true });
    await db.Driver.destroy({ where: {}, force: true });
    await db.UserAddress.destroy({ where: {}, force: true });
    await db.User.destroy({ where: {}, force: true });
    await db.DeliveryArea.destroy({ where: {}, force: true });
    await db.OtpCode.destroy({ where: {}, force: true });
    console.log('✅ تم حذف البيانات القديمة\n');

    // 2. إضافة المسؤول الرئيسي
    console.log('👤 إضافة المسؤول الرئيسي...');
    const adminPassword = await bcrypt.hash('admin123', 10);
    const superAdmin = await db.User.create({
      phone: '0500000001',
      username: 'superadmin',
      full_name: 'المسؤول الرئيسي',
      email: 'admin@fooddelivery.com',
      password_hash: adminPassword,
      role: 'super_admin',
      is_active: true
    });
    console.log(`✅ تم إضافة المسؤول: ${superAdmin.username}\n`);

    // 3. إضافة المستخدمين
    console.log('👥 إضافة المستخدمين...');
    const users = [];
    for (const userData of usersData) {
      const password_hash = await bcrypt.hash(userData.password, 10);
      const user = await db.User.create({
        ...userData,
        password_hash,
        is_active: true
      });
      users.push(user);
    }
    console.log(`✅ تم إضافة ${users.length} مستخدم\n`);

    // 4. إضافة عناوين للمستخدمين
    console.log('📍 إضافة عناوين المستخدمين...');
    const addresses = [];
    for (let i = 0; i < users.length; i++) {
      const address = await db.UserAddress.create({
        user_id: users[i].user_id,
        address_label: i % 2 === 0 ? 'المنزل' : 'العمل',
        address_details: `الرياض، حي ${['العليا', 'النخيل', 'الملقا', 'الربوة', 'الياسمين'][i % 5]}، مبنى ${i + 1}`,
        building_number: `${1000 + i}`,
        floor_number: `${(i % 10) + 1}`,
        latitude: 24.7136 + (Math.random() * 0.1),
        longitude: 46.6753 + (Math.random() * 0.1),
        is_default: true
      });
      addresses.push(address);
    }
    console.log(`✅ تم إضافة ${addresses.length} عنوان\n`);

    // 5. إضافة المطاعم
    console.log('🍽️  إضافة المطاعم...');
    const restaurants = [];
    for (const restaurantData of restaurantsData) {
      const restaurant = await db.Restaurant.create(restaurantData);
      restaurants.push(restaurant);
    }
    console.log(`✅ تم إضافة ${restaurants.length} مطعم\n`);

    // 6. إضافة الأطباق
    console.log('🍕 إضافة الأطباق...');
    let totalMenuItems = 0;
    for (const restaurant of restaurants) {
      const items = menuItemsData[restaurant.restaurant_id];
      for (const itemData of items) {
        await db.MenuItem.create({
          restaurant_id: restaurant.restaurant_id,
          ...itemData
        });
        totalMenuItems++;
      }
    }
    console.log(`✅ تم إضافة ${totalMenuItems} طبق\n`);

    // 7. إضافة السائقين
    console.log('🚗 إضافة السائقين...');
    const drivers = [];
    for (const driverData of driversData) {
      const password_hash = await bcrypt.hash(driverData.password, 10);
      const { password, ...driverInfo } = driverData;
      const driver = await db.Driver.create({
        ...driverInfo,
        password_hash,
        current_latitude: 24.7136 + (Math.random() * 0.1),
        current_longitude: 46.6753 + (Math.random() * 0.1),
        last_location_update: new Date()
      });
      drivers.push(driver);
    }
    console.log(`✅ تم إضافة ${drivers.length} سائق\n`);

    // 8. إضافة مناطق التوصيل
    console.log('🗺️  إضافة مناطق التوصيل...');
    const areas = [];
    for (const areaData of deliveryAreasData) {
      const area = await db.DeliveryArea.create(areaData);
      areas.push(area);
    }
    console.log(`✅ تم إضافة ${areas.length} منطقة توصيل\n`);

    // 9. إضافة طلبات وهمية
    console.log('📦 إضافة طلبات وهمية...');
    const orders = [];
    const orderStatuses = ['delivered', 'delivered', 'delivered', 'pending', 'accepted', 'preparing'];
    
    for (let i = 0; i < 15; i++) {
      const user = users[i % users.length];
      const restaurant = restaurants[i % restaurants.length];
      const driver = drivers[i % drivers.length];
      const address = addresses[i % addresses.length];
      const status = orderStatuses[i % orderStatuses.length];
      
      const order = await db.Order.create({
        order_number: `ORD${Date.now()}${i}`,
        user_id: user.user_id,
        restaurant_id: restaurant.restaurant_id,
        driver_id: status !== 'pending' ? driver.driver_id : null,
        delivery_address_id: address.address_id,
        subtotal: 50.00 + (i * 10),
        delivery_fee: 10.00,
        total_amount: 60.00 + (i * 10),
        order_status: status,
        payment_method: i % 2 === 0 ? 'cash' : 'card',
        payment_status: status === 'delivered' ? 'paid' : 'pending',
        created_at: new Date(Date.now() - (i * 86400000)), // أيام مختلفة
        accepted_at: status !== 'pending' ? new Date(Date.now() - (i * 86400000) + 600000) : null,
        delivered_at: status === 'delivered' ? new Date(Date.now() - (i * 86400000) + 3600000) : null
      });
      orders.push(order);

      // إضافة عناصر الطلب
      const menuItems = await db.MenuItem.findAll({
        where: { restaurant_id: restaurant.restaurant_id },
        limit: 3
      });

      for (const menuItem of menuItems) {
        await db.OrderItem.create({
          order_id: order.order_id,
          item_id: menuItem.item_id,
          item_name: menuItem.item_name,
          quantity: Math.floor(Math.random() * 3) + 1,
          unit_price: menuItem.price,
          total_price: menuItem.price * (Math.floor(Math.random() * 3) + 1)
        });
      }
    }
    console.log(`✅ تم إضافة ${orders.length} طلب\n`);

    // 10. إضافة تقييمات
    console.log('⭐ إضافة تقييمات...');
    let ratingsCount = 0;
    for (const order of orders) {
      if (order.order_status === 'delivered') {
        await db.Rating.create({
          order_id: order.order_id,
          user_id: order.user_id,
          restaurant_id: order.restaurant_id,
          driver_id: order.driver_id,
          restaurant_rating: Math.floor(Math.random() * 2) + 4, // 4 أو 5
          driver_rating: Math.floor(Math.random() * 2) + 4, // 4 أو 5
          restaurant_comment: ['ممتاز', 'رائع جداً', 'طعام لذيذ', 'خدمة رائعة', 'سأطلب مرة أخرى'][Math.floor(Math.random() * 5)],
          driver_comment: ['سائق محترم', 'وصل في الوقت', 'سريع جداً', 'خدمة ممتازة'][Math.floor(Math.random() * 4)]
        });
        ratingsCount++;
      }
    }
    console.log(`✅ تم إضافة ${ratingsCount} تقييم\n`);

    // 11. إضافة إشعارات
    console.log('🔔 إضافة إشعارات...');
    let notificationsCount = 0;
    for (let i = 0; i < 20; i++) {
      const user = users[i % users.length];
      const order = orders[i % orders.length];
      
      await db.Notification.create({
        user_id: user.user_id,
        order_id: order.order_id,
        title: ['طلب جديد', 'تم قبول الطلب', 'جاري التحضير', 'الطلب في الطريق', 'تم التوصيل'][i % 5],
        message: `تحديث حالة الطلب #${order.order_number}`,
        is_read: i % 3 === 0,
        created_at: new Date(Date.now() - (i * 3600000))
      });
      notificationsCount++;
    }
    console.log(`✅ تم إضافة ${notificationsCount} إشعار\n`);

    // 12. إضافة مدفوعات
    console.log('💳 إضافة مدفوعات...');
    let paymentsCount = 0;
    for (const order of orders) {
      if (order.payment_status === 'paid') {
        await db.Payment.create({
          order_id: order.order_id,
          payment_method: order.payment_method,
          amount: order.total_amount,
          payment_status: 'completed',
          transaction_id: `TXN${Date.now()}${order.order_id}`,
          payment_date: order.delivered_at
        });
        paymentsCount++;
      }
    }
    console.log(`✅ تم إضافة ${paymentsCount} دفعة\n`);

    // طباعة الملخص
    console.log('═══════════════════════════════════════════');
    console.log('✅ اكتمل Seeding بنجاح!');
    console.log('═══════════════════════════════════════════');
    console.log('📊 ملخص البيانات المضافة:');
    console.log('───────────────────────────────────────────');
    console.log(`👤 مسؤول: 1`);
    console.log(`👥 مستخدمين: ${users.length}`);
    console.log(`📍 عناوين: ${addresses.length}`);
    console.log(`🍽️  مطاعم: ${restaurants.length}`);
    console.log(`🍕 أطباق: ${totalMenuItems}`);
    console.log(`🚗 سائقين: ${drivers.length}`);
    console.log(`🗺️  مناطق توصيل: ${areas.length}`);
    console.log(`📦 طلبات: ${orders.length}`);
    console.log(`⭐ تقييمات: ${ratingsCount}`);
    console.log(`🔔 إشعارات: ${notificationsCount}`);
    console.log(`💳 مدفوعات: ${paymentsCount}`);
    console.log('═══════════════════════════════════════════');
    console.log('\n🔑 بيانات تسجيل الدخول:\n');
    console.log('المسؤول الرئيسي:');
    console.log('  Username: superadmin');
    console.log('  Phone: 0500000001');
    console.log('  Password: admin123\n');
    console.log('مستخدم تجريبي:');
    console.log('  Phone: 0501111111');
    console.log('  Password: 123456\n');
    console.log('سائق تجريبي:');
    console.log('  Phone: 0561111111');
    console.log('  Password: 123456\n');
    console.log('═══════════════════════════════════════════');

  } catch (error) {
    console.error('❌ خطأ في عملية Seeding:', error);
    throw error;
  }
};

// تشغيل Seeder
const runSeeder = async () => {
  try {
    // الاتصال بقاعدة البيانات
    await db.sequelize.authenticate();
    console.log('✅ تم الاتصال بقاعدة البيانات\n');

    // تشغيل Seeder
    await seedDatabase();

    // إغلاق الاتصال
    await db.sequelize.close();
    console.log('\n✅ تم إغلاق الاتصال بقاعدة البيانات');
    process.exit(0);

  } catch (error) {
    console.error('❌ خطأ:', error);
    process.exit(1);
  }
};

// تشغيل إذا تم استدعاء الملف مباشرة
if (require.main === module) {
  runSeeder();
}

module.exports = { seedDatabase };