import { gql } from '@apollo/client';

// ============================================================
// AUTH MUTATIONS
// ============================================================

export const REGISTER_MUTATION = gql`
  mutation Register($input: CreateUserInput!) {
    register(input: $input) {
      user {
        userId
        name
        email
        role
      }
      message
    }
  }
`;

export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      user {
        userId
        name
        email
        role
      }
      message
    }
  }
`;

export const LOGOUT_MUTATION = gql`
  mutation Logout {
    logout
  }
`;

export const REFRESH_TOKEN_MUTATION = gql`
  mutation RefreshToken {
    refreshToken {
      user {
        userId
        name
        email
        role
      }
      message
    }
  }
`;

// ============================================================
// USER QUERIES
// ============================================================

export const ME_QUERY = gql`
  query Me {
    me {
      userId
      name
      email
      phoneNumber
      role
      isActive
      addresses {
        id
        label
        addressLine1
        addressLine2
        city
        state
        pincode
        isDefault
      }
      createdAt
    }
  }
`;

export const GET_MY_ADDRESSES = gql`
  query GetMyAddresses {
    myAddresses {
      id
      label
      addressLine1
      addressLine2
      city
      state
      pincode
      isDefault
    }
  }
`;

export const ADD_ADDRESS_MUTATION = gql`
  mutation AddAddress($input: CreateAddressInput!) {
    addAddress(input: $input) {
      id
      label
      addressLine1
      addressLine2
      city
      state
      pincode
      isDefault
    }
  }
`;

export const REMOVE_ADDRESS_MUTATION = gql`
  mutation RemoveAddress($addressId: String!) {
    removeAddress(addressId: $addressId)
  }
`;

// ============================================================
// PRODUCT QUERIES
// ============================================================

export const GET_PRODUCTS = gql`
  query GetProducts($category: String) {
    products(category: $category) {
      id
      name
      description
      detailedDescription
      price
      salePrice
      onSale
      category
      imageUrl
      inStock
      quantity
      preparation
      shelfLife
      storage
      delivery
      mixedFruitsAndJuice
      ingredients
      keyBenefits
      createdAt
      updatedAt
    }
  }
`;

export const GET_PRODUCT = gql`
  query GetProduct($id: ID!) {
    product(id: $id) {
      id
      name
      description
      detailedDescription
      price
      salePrice
      onSale
      category
      imageUrl
      inStock
      quantity
      preparation
      shelfLife
      storage
      delivery
      mixedFruitsAndJuice
      ingredients
      keyBenefits
      createdAt
      updatedAt
    }
  }
`;

// ============================================================
// CART QUERIES & MUTATIONS
// ============================================================

export const GET_CART = gql`
  query GetCart {
    cart {
      id
      totalAmount
      totalItems
      items {
        id
        quantity
        price
        subtotal
        product {
          id
          name
          imageUrl
          price
          salePrice
          inStock
          category
        }
      }
      createdAt
      updatedAt
    }
  }
`;

export const ADD_TO_CART = gql`
  mutation AddToCart($input: AddToCartInput!) {
    addToCart(input: $input) {
      id
      totalAmount
      totalItems
      items {
        id
        quantity
        price
        subtotal
        product {
          id
          name
          imageUrl
          price
          salePrice
          inStock
        }
      }
    }
  }
`;

export const UPDATE_CART_ITEM = gql`
  mutation UpdateCartItem($input: UpdateCartItemInput!) {
    updateCartItem(input: $input) {
      id
      totalAmount
      totalItems
      items {
        id
        quantity
        price
        subtotal
        product {
          id
          name
          imageUrl
          price
          salePrice
        }
      }
    }
  }
`;

export const REMOVE_CART_ITEM = gql`
  mutation RemoveCartItem($cartItemId: ID!) {
    removeCartItem(cartItemId: $cartItemId) {
      id
      totalAmount
      totalItems
      items {
        id
        quantity
        price
      }
    }
  }
`;

export const CLEAR_CART = gql`
  mutation ClearCart {
    clearCart {
      id
      totalAmount
      totalItems
      items {
        id
      }
    }
  }
`;

// ============================================================
// ORDER QUERIES & MUTATIONS
// ============================================================

export const CREATE_ORDER = gql`
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      id
      status
      totalAmount
      paymentStatus
      deliveryAddress
      createdAt
    }
  }
`;

export const GET_MY_ORDERS = gql`
  query GetMyOrders {
    myOrders {
      id
      status
      totalAmount
      paymentStatus
      paymentMethod
      razorpayPaymentId
      deliveryAddress
      createdAt
      items {
        id
        productName
        quantity
        unitPrice
        subtotal
      }
    }
  }
`;

export const GET_ORDER = gql`
  query GetOrder($id: String!) {
    order(id: $id) {
      id
      status
      totalAmount
      paymentStatus
      paymentMethod
      razorpayPaymentId
      deliveryAddress
      notes
      createdAt
      updatedAt
      items {
        id
        productName
        quantity
        unitPrice
        subtotal
        product {
          id
          imageUrl
        }
      }
    }
  }
`;

// ============================================================
// PAYMENT MUTATIONS
// ============================================================

export const CREATE_PAYMENT_ORDER = gql`
  mutation CreatePaymentOrder($orderId: String!) {
    createPaymentOrder(orderId: $orderId) {
      razorpayOrderId
      amount
      currency
      keyId
    }
  }
`;

export const VERIFY_PAYMENT = gql`
  mutation VerifyPayment($input: VerifyPaymentInput!) {
    verifyPayment(input: $input) {
      success
      orderId
      paymentId
    }
  }
`;

// ============================================================
// ADMIN QUERIES & MUTATIONS
// ============================================================

export const GET_ALL_ORDERS = gql`
  query GetAllOrders {
    allOrders {
      id
      status
      totalAmount
      deliveryFee
      paymentStatus
      paymentMethod
      razorpayOrderId
      razorpayPaymentId
      notes
      deliveryAddress
      createdAt
      user {
        userId
        name
        email
        phoneNumber
      }
      items {
        id
        productName
        quantity
        unitPrice
        subtotal
      }
    }
  }
`;

export const UPDATE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) {
    updateOrderStatus(input: $input) {
      id
      status
      paymentStatus
      updatedAt
    }
  }
`;

export const GET_ALL_USERS = gql`
  query GetAllUsers {
    users {
      userId
      name
      email
      phoneNumber
      role
      isActive
      createdAt
    }
  }
`;

export const ADMIN_UPDATE_USER = gql`
  mutation AdminUpdateUser($input: AdminUpdateUserInput!) {
    adminUpdateUser(input: $input) {
      userId
      role
      isActive
    }
  }
`;

export const GET_DASHBOARD_STATS = gql`
  query GetDashboardStats {
    dashboardStats {
      totalOrders
      totalRevenue
      subscriptionRevenue
      activeSubscriptions
      activeUsers
      pendingOrders
      deliveredOrders
      totalProducts
    }
  }
`;

export const CREATE_PRODUCT = gql`
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(createProductInput: $input) {
      id
      name
      description
      detailedDescription
      price
      salePrice
      onSale
      category
      imageUrl
      inStock
      quantity
      preparation
      shelfLife
      storage
      delivery
      mixedFruitsAndJuice
      ingredients
      keyBenefits
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_PRODUCT = gql`
  mutation UpdateProduct($input: UpdateProductInput!) {
    updateProduct(updateProductInput: $input) {
      id
      name
      description
      detailedDescription
      price
      salePrice
      onSale
      category
      imageUrl
      inStock
      quantity
      preparation
      shelfLife
      storage
      delivery
      mixedFruitsAndJuice
      ingredients
      keyBenefits
      createdAt
      updatedAt
    }
  }
`;

export const DELETE_PRODUCT = gql`
  mutation DeleteProduct($id: ID!) {
    removeProduct(id: $id)
  }
`;

export const GET_PRESIGNED_UPLOAD_URL = gql`
  mutation GetPresignedUploadUrl($filename: String!, $fileType: String!) {
    getPresignedUploadUrl(filename: $filename, fileType: $fileType) {
      uploadUrl
      fileUrl
      isS3
    }
  }
`;

export const GET_ALL_PAYMENTS = gql`
  query GetAllPayments {
    allPayments {
      id
      paymentType
      amount
      currency
      razorpayOrderId
      razorpayPaymentId
      gatewayMethod
      failureCode
      failureReason
      amountRefunded
      razorpayRefundId
      capturedAt
      needsManualReview
      reviewNote
      status
      orderId
      subscriptionId
      userId
      createdAt
    }
  }
`;

export const GET_WEBHOOK_EVENTS = gql`
  query GetWebhookEvents($limit: Int) {
    webhookEvents(limit: $limit) {
      id
      eventId
      eventType
      razorpayOrderId
      razorpayPaymentId
      status
      errorMessage
      processedAt
      createdAt
    }
  }
`;

// ============================================================
// SUBSCRIPTIONS QUERIES & MUTATIONS
// ============================================================

export const GET_SUBSCRIPTION_PLANS = gql`
  query GetSubscriptionPlans {
    subscriptionPlans {
      id
      slug
      name
      tag
      badge
      description
      price
      periodLabel
      durationDays
      deliveryDays
      features
      popular
      sortOrder
    }
  }
`;

export const GET_SUBSCRIPTION_PLAN = gql`
  query GetSubscriptionPlan($slug: String!) {
    subscriptionPlan(slug: $slug) {
      id
      slug
      name
      tag
      badge
      description
      price
      periodLabel
      durationDays
      deliveryDays
      features
      popular
    }
  }
`;

export const GET_MY_SUBSCRIPTIONS = gql`
  query GetMySubscriptions {
    mySubscriptions {
      id
      status
      startDate
      endDate
      totalDeliveries
      completedDeliveries
      remainingDeliveries
      timeSlot
      deliveryAddress
      pincode
      notes
      amountPaid
      paymentStatus
      razorpayPaymentId
      createdAt
      plan {
        id
        slug
        name
        price
        periodLabel
        durationDays
      }
      deliveries {
        id
        deliveryDate
        status
        assignedRider
        proofNote
      }
    }
  }
`;

export const CREATE_SUBSCRIPTION_MUTATION = gql`
  mutation CreateSubscription($input: CreateSubscriptionInput!) {
    createSubscription(input: $input) {
      razorpayOrderId
      amount
      currency
      keyId
      subscription {
        id
        status
        startDate
        endDate
        amountPaid
        plan {
          id
          name
          slug
        }
      }
    }
  }
`;

export const RETRY_SUBSCRIPTION_PAYMENT_MUTATION = gql`
  mutation RetrySubscriptionPayment($subscriptionId: ID!) {
    retrySubscriptionPayment(subscriptionId: $subscriptionId) {
      razorpayOrderId
      amount
      currency
      keyId
      subscription {
        id
        status
        paymentStatus
      }
    }
  }
`;

export const CANCEL_SUBSCRIPTION_MUTATION = gql`
  mutation CancelSubscription($subscriptionId: ID!) {
    cancelSubscription(subscriptionId: $subscriptionId) {
      id
      status
      paymentStatus
    }
  }
`;

export const VERIFY_SUBSCRIPTION_PAYMENT_MUTATION = gql`
  mutation VerifySubscriptionPayment($input: VerifySubscriptionPaymentInput!) {
    verifySubscriptionPayment(input: $input) {
      id
      status
      startDate
      endDate
      remainingDeliveries
      paymentStatus
    }
  }
`;

export const SKIP_SUBSCRIPTION_DAY_MUTATION = gql`
  mutation SkipSubscriptionDay($subscriptionId: ID!, $deliveryDate: String!) {
    skipSubscriptionDay(subscriptionId: $subscriptionId, deliveryDate: $deliveryDate) {
      id
      status
      endDate
      remainingDeliveries
      completedDeliveries
      deliveries {
        id
        deliveryDate
        status
      }
    }
  }
`;

export const PAUSE_SUBSCRIPTION_MUTATION = gql`
  mutation PauseSubscription($subscriptionId: ID!) {
    pauseSubscription(subscriptionId: $subscriptionId) {
      id
      status
      remainingDeliveries
    }
  }
`;

export const RESUME_SUBSCRIPTION_MUTATION = gql`
  mutation ResumeSubscription($subscriptionId: ID!, $resumeDate: String!) {
    resumeSubscription(subscriptionId: $subscriptionId, resumeDate: $resumeDate) {
      id
      status
      endDate
      remainingDeliveries
      deliveries {
        id
        deliveryDate
        status
      }
    }
  }
`;

export const UPDATE_SUBSCRIPTION_PREFERENCES_MUTATION = gql`
  mutation UpdateSubscriptionPreferences($input: UpdateSubscriptionPreferencesInput!) {
    updateSubscriptionPreferences(input: $input) {
      id
      timeSlot
      notes
      status
    }
  }
`;

export const ADMIN_GET_SUBSCRIPTIONS = gql`
  query AdminGetSubscriptions($status: SubscriptionStatus, $pincode: String) {
    adminSubscriptions(status: $status, pincode: $pincode) {
      id
      status
      startDate
      endDate
      totalDeliveries
      completedDeliveries
      remainingDeliveries
      timeSlot
      deliveryAddress
      pincode
      notes
      amountPaid
      paymentStatus
      razorpayPaymentId
      createdAt
      user {
        userId
        name
        email
        phoneNumber
      }
      plan {
        id
        name
        slug
        price
      }
    }
  }
`;

export const ADMIN_GET_DAILY_DELIVERIES = gql`
  query AdminGetDailyDeliveries($date: String!, $pincode: String) {
    adminDailyDeliveries(date: $date, pincode: $pincode) {
      id
      deliveryDate
      status
      assignedRider
      proofNote
      subscription {
        id
        timeSlot
        deliveryAddress
        pincode
        notes
        remainingDeliveries
        user {
          userId
          name
          phoneNumber
        }
        plan {
          id
          name
        }
      }
    }
  }
`;

export const ADMIN_UPDATE_DELIVERY_STATUS = gql`
  mutation AdminUpdateDeliveryStatus($input: UpdateSubscriptionDeliveryInput!) {
    adminUpdateDeliveryStatus(input: $input) {
      id
      status
      assignedRider
      proofNote
    }
  }
`;

export const ADMIN_UPDATE_SUBSCRIPTION_STATUS = gql`
  mutation AdminUpdateSubscriptionStatus($subscriptionId: ID!, $status: SubscriptionStatus!) {
    adminUpdateSubscriptionStatus(subscriptionId: $subscriptionId, status: $status) {
      id
      status
      remainingDeliveries
      completedDeliveries
    }
  }
`;

// ============================================================
// WHATSAPP ADMIN INBOX QUERIES & MUTATIONS
// ============================================================

export const GET_WHATSAPP_STATUS = gql`
  query GetWhatsAppStatus {
    whatsappStatus {
      enabled
      configured
      apiVersion
      webhookUrl
      unreadTotal
      templates {
        name
        label
        description
        placeholders
      }
    }
  }
`;

export const GET_WHATSAPP_CONVERSATIONS = gql`
  query GetWhatsAppConversations($filter: String, $search: String) {
    whatsappConversations(filter: $filter, search: $search) {
      id
      waId
      userId
      customerName
      lastMessageText
      lastMessageAt
      lastCustomerMessageAt
      unreadCount
      botPaused
      status
      user {
        userId
        name
        email
        phoneNumber
      }
    }
  }
`;

export const GET_WHATSAPP_MESSAGES = gql`
  query GetWhatsAppMessages($conversationId: ID!, $limit: Int) {
    whatsappMessages(conversationId: $conversationId, limit: $limit) {
      id
      conversationId
      waMessageId
      direction
      source
      type
      body
      templateName
      deliveryStatus
      errorMessage
      linkedOrderId
      linkedSubscriptionId
      createdAt
    }
  }
`;

export const GET_WHATSAPP_CUSTOMER_CONTEXT = gql`
  query GetWhatsAppCustomerContext($conversationId: ID!) {
    whatsappCustomerContext(conversationId: $conversationId) {
      withinServiceWindow
      user {
        userId
        name
        email
        phoneNumber
        whatsappOptIn
      }
      recentOrders {
        id
        status
        paymentStatus
        totalAmount
        createdAt
      }
      subscriptions {
        id
        status
        remainingDeliveries
        totalDeliveries
        timeSlot
        endDate
        plan {
          id
          name
        }
      }
    }
  }
`;

export const START_WHATSAPP_CHAT = gql`
  mutation StartWhatsAppChat($input: StartWhatsAppChatInput!) {
    startWhatsAppChat(input: $input) {
      id
      waId
      userId
      customerName
      lastCustomerMessageAt
      unreadCount
      botPaused
      status
    }
  }
`;

export const SEND_WHATSAPP_MESSAGE = gql`
  mutation SendWhatsAppMessage($conversationId: ID!, $text: String!) {
    sendWhatsAppMessage(conversationId: $conversationId, text: $text) {
      id
      conversationId
      direction
      source
      type
      body
      deliveryStatus
      errorMessage
      createdAt
    }
  }
`;

export const SEND_WHATSAPP_TEMPLATE = gql`
  mutation SendWhatsAppTemplate($input: SendWhatsAppTemplateInput!) {
    sendWhatsAppTemplate(input: $input) {
      id
      conversationId
      direction
      source
      type
      body
      templateName
      deliveryStatus
      errorMessage
      createdAt
    }
  }
`;

export const SET_WHATSAPP_BOT_PAUSED = gql`
  mutation SetConversationBotPaused($conversationId: ID!, $paused: Boolean!) {
    setConversationBotPaused(conversationId: $conversationId, paused: $paused) {
      id
      botPaused
    }
  }
`;

export const MARK_WHATSAPP_CONVERSATION_READ = gql`
  mutation MarkConversationRead($conversationId: ID!) {
    markConversationRead(conversationId: $conversationId) {
      id
      unreadCount
    }
  }
`;

export const UPDATE_WHATSAPP_CONVERSATION_STATUS = gql`
  mutation UpdateConversationStatus($conversationId: ID!, $status: WhatsAppConversationStatus!) {
    updateConversationStatus(conversationId: $conversationId, status: $status) {
      id
      status
      unreadCount
    }
  }
`;

// ============================================================
// BLOG QUERIES & MUTATIONS
// ============================================================

export const GET_BLOG_POSTS = gql`
  query GetBlogPosts($category: String) {
    blogPosts(category: $category) {
      id
      slug
      title
      metaDescription
      excerpt
      category
      content
      coverImage
      readTime
      status
      publishedAt
      faqs {
        q
        a
      }
      ctaLabel
      ctaPath
      updatedAt
    }
  }
`;

export const GET_BLOG_POST = gql`
  query GetBlogPost($slug: String!) {
    blogPost(slug: $slug) {
      id
      slug
      title
      metaDescription
      excerpt
      category
      content
      coverImage
      readTime
      status
      publishedAt
      faqs {
        q
        a
      }
      ctaLabel
      ctaPath
      updatedAt
    }
  }
`;

export const ADMIN_GET_BLOG_POSTS = gql`
  query AdminGetBlogPosts {
    adminBlogPosts {
      id
      slug
      title
      metaDescription
      excerpt
      category
      content
      coverImage
      readTime
      status
      publishedAt
      faqs {
        q
        a
      }
      ctaLabel
      ctaPath
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_BLOG_POST = gql`
  mutation CreateBlogPost($input: CreateBlogPostInput!) {
    createBlogPost(input: $input) {
      id
      slug
      title
      category
      status
      publishedAt
      updatedAt
    }
  }
`;

export const UPDATE_BLOG_POST = gql`
  mutation UpdateBlogPost($input: UpdateBlogPostInput!) {
    updateBlogPost(input: $input) {
      id
      slug
      title
      category
      status
      publishedAt
      updatedAt
    }
  }
`;

export const PUBLISH_BLOG_POST = gql`
  mutation PublishBlogPost($id: ID!, $published: Boolean) {
    publishBlogPost(id: $id, published: $published) {
      id
      slug
      status
      publishedAt
      updatedAt
    }
  }
`;

export const DELETE_BLOG_POST = gql`
  mutation DeleteBlogPost($id: ID!) {
    deleteBlogPost(id: $id)
  }
`;


