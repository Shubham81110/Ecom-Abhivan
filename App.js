import React, { useState, useEffect, createContext, useRef, useContext, useCallback } from 'react';
import {
    View, Text, FlatList, Image, StyleSheet, TouchableOpacity,
    ActivityIndicator, SafeAreaView, StatusBar, useWindowDimensions,
    ScrollView, TextInput, Modal, Alert, Animated, Easing
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';


// Your predefined categories
const categories = [
    'Audio', 'Drones + Electronics', 'Photo + Video', 'Gaming + VR', 'Networking',
    'Notebooks + PCs', 'PC components', 'Peripherals', 'Smartphones + Tablets',
    'Software solutions', 'TV + Home cinema'
];


// Create context for shared state
export const AppContext = createContext();

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// User data
const userData = {
    name: 'Michael',
    email: 'michael@example.com',
    joinDate: 'Joined January 2023',
    orders: 12,
    address: '123 Main St, New York, NY 10001',
    paymentMethod: 'Visa ending in 4242'
};

// Order Status Animation Component
const OrderStatusAnimation = ({ status }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0)).current;

    const getIconAndText = () => {
        switch (status) {
            case 'Order Placed':
                return { icon: 'checkmark-circle-outline', text: 'Order Placed!', color: '#4CAF50' };
            case 'Getting Packed':
                return { icon: 'cube-outline', text: 'Getting Packed...', color: '#2196F3' };
            case 'Dispatched':
                return { icon: 'truck-outline', text: 'Dispatched!', color: '#FF9800' };
            case 'On the Way':
                return { icon: 'navigate-circle-outline', text: 'On the Way!', color: '#795548' };
            case 'Delivered':
                return { icon: 'home-outline', text: 'Delivered!', color: '#607D8B' };
            default:
                return { icon: 'information-circle-outline', text: 'Unknown Status', color: '#9E9E9E' };
        }
    };

    useEffect(() => {
        fadeAnim.setValue(0);
        scaleAnim.setValue(0);
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                useNativeDriver: true,
            })
        ]).start();
    }, [status]);

    const { icon, text, color } = getIconAndText();

    return (
        <Animated.View style={[styles.animationContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            <Ionicons name={icon} size={60} color={color} />
            <Text style={[styles.animationText, { color }]}>{text}</Text>
        </Animated.View>
    );
};

// Screens
function HomeScreen({ navigation }) {
    const { favorites, cart, addToCart, toggleFavorite } = React.useContext(AppContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const carouselRef = useRef(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const { width } = useWindowDimensions();
    const carouselWidth = width * 0.9;
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [filteredProducts, setFilteredProducts] = useState([]);

    // Dummy data for extended categories (if API fails or for testing)
    const dummyProducts = {
        'electronics': [
            { id: 1, title: 'iPhone 12', price: 999.99, category: 'electronics', description: 'Latest iPhone model', image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_.jpg', rating: { rate: 4.8, count: 200 } },
            { id: 2, title: 'MacBook Pro', price: 1999.99, category: 'electronics', description: 'Powerful laptop for professionals', image: 'https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_.jpg', rating: { rate: 4.9, count: 150 } },
            { id: 3, title: 'Samsung Galaxy S21', price: 799.99, category: 'electronics', description: 'Flagship Android phone', image: 'https://images.samsung.com/is/image/samsung/assets/in/smartphones/galaxy-s21-ultra-5g/buy/S21_Ultra_M_P_S8.jpg?$720_576_PNG$', rating: { rate: 4.7, count: 180 } },
            { id: 4, title: 'Sony WH-1000XM4', price: 349.99, category: 'electronics', description: 'Industry-leading noise cancelling headphones', image: 'https://www.sony.co.in/image/ef17c24a9a0f7e6515c0e271607590d9?fmt=png-alpha&wid=480', rating: { rate: 4.9, count: 500 } },
            { id: 5, title: 'DJI Mavic Air 2', price: 799.00, category: 'electronics', description: 'Compact yet powerful drone', image: 'https://m.media-amazon.com/images/I/61NlB8qLzSL._AC_SL1500_.jpg', rating: { rate: 4.6, count: 120 } }
        ]
    };

    const mapToCustomCategory = (product) => {
        const title = product.title.toLowerCase();
        const category = product.category ? product.category.toLowerCase() : ''; // Handle missing category

        if (title.includes('headphone') || title.includes('speaker') || title.includes('audio')) return 'Audio';
        if (category.includes('electronics') || title.includes('drone') || title.includes('smartwatch')) return 'Drones + Electronics';
        if (title.includes('camera') || title.includes('video') || title.includes('photo')) return 'Photo + Video';
        if (title.includes('game') || title.includes('vr') || title.includes('playstation') || title.includes('xbox')) return 'Gaming + VR';
        if (title.includes('router') || title.includes('network') || title.includes('ethernet')) return 'Networking';
        if (title.includes('laptop') || title.includes('macbook') || title.includes('pc') || title.includes('computer')) return 'Notebooks + PCs';
        if (title.includes('gpu') || title.includes('graphics card') || title.includes('processor') || title.includes('ram')) return 'PC components';
        if (title.includes('keyboard') || title.includes('mouse') || title.includes('monitor') || title.includes('printer')) return 'Peripherals';
        if (title.includes('phone') || title.includes('tablet') || title.includes('smartphone')) return 'Smartphones + Tablets';
        if (title.includes('adobe') || title.includes('microsoft office') || title.includes('software')) return 'Software solutions';
        if (title.includes('tv') || title.includes('oled') || title.includes('home cinema') || title.includes('projector')) return 'TV + Home cinema';
        return null; // Return null if no mapping is found
    };


    useEffect(() => {
        setLoading(true);
        fetch('https://fakestoreapi.com/products')
            .then(res => res.json())
            .then(data => {
                const mappedData = data.map(product => ({
                    ...product,
                    category: mapToCustomCategory(product) || product.category // Use custom or fallback
                })).filter(product => product.category !== null); // Filter out unmapped
                setProducts(mappedData);
                setFilteredProducts(mappedData);
            })
            .catch(error => {
                console.error(error);
                const allDummyProducts = Object.values(dummyProducts).flat().map(product => ({
                    ...product,
                    category: mapToCustomCategory(product) || product.category
                })).filter(product => product.category !== null); // Ensure dummy products are also mapped
                setProducts(allDummyProducts);
                setFilteredProducts(allDummyProducts);
            })
            .finally(() => setLoading(false));
    }, []);

    const deals = selectedCategory === 'All' ? products.slice(0, 5) : [];

    useEffect(() => {
        if (selectedCategory === 'All') {
            setFilteredProducts(products);
        } else {
            setFilteredProducts(products.filter(product => product.category === selectedCategory));
        }
    }, [selectedCategory, products]);

    useEffect(() => {
        if (deals.length === 0 || selectedCategory !== 'All') return;
        const timer = setInterval(() => {
            setCurrentIndex(prevIndex => {
                const nextIndex = (prevIndex + 1) % deals.length;
                carouselRef.current?.scrollToIndex({ index: nextIndex, animated: true });
                return nextIndex;
            });
        }, 4000);
        return () => clearInterval(timer);
    }, [currentIndex, deals.length, selectedCategory]);

    const discount = price => (price * 0.54).toFixed(2);

    const renderDeal = ({ item }) => (
        <TouchableOpacity
            style={[styles.dealCard, { width: width * 0.9 }]}
            onPress={() => navigation.navigate('ProductView', { product: item })}
        >
            <Image source={{ uri: item.image }} style={styles.dealImageLeft} />
            <View style={styles.dealMetadataContainerRight}>
                <Text style={styles.dealCategory}>{item.category}</Text>
                <Text style={styles.dealTitleRight} numberOfLines={2}>{item.title}</Text>
                <View style={styles.priceRow}>
                    <Text style={styles.discounted}>${discount(item.price)}</Text>
                    <Text style={styles.original}>${item.price.toFixed(2)}</Text>
                </View>
                <TouchableOpacity
                    style={styles.addToCartButtonDeal}
                    onPress={(e) => {
                        e.stopPropagation();
                        addToCart(item);
                    }}
                >
                    <Text style={styles.addToCartText}>Add to Cart</Text>
                </TouchableOpacity>
            </View>
            <TouchableOpacity
                style={styles.heartIcon}
                onPress={(e) => {
                    e.stopPropagation();
                    toggleFavorite(item);
                }}
            >
                <Ionicons
                    name={favorites.some(fav => fav.id === item.id) ? 'heart' : 'heart-outline'}
                    size={24}
                    color={favorites.some(fav => fav.id === item.id) ? 'red' : '#000'}
                />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const renderProduct = ({ item }) => (
        <TouchableOpacity
            style={styles.productCard}
            onPress={() => navigation.navigate('ProductView', { product: item })}
        >
            <Image source={{ uri: item.image }} style={styles.productImage} />
            <Text style={styles.productTitle} numberOfLines={2}>{item.title}</Text>
            <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
            <View style={styles.productActions}>
                <TouchableOpacity
                    style={styles.productHeart}
                    onPress={(e) => {
                        e.stopPropagation();
                        toggleFavorite(item);
                    }}
                >
                    <Ionicons
                        name={favorites.some(fav => fav.id === item.id) ? 'heart' : 'heart-outline'}
                        size={20}
                        color={favorites.some(fav => fav.id === item.id) ? 'red' : '#000'}
                    />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.productCartButton}
                    onPress={(e) => {
                        e.stopPropagation();
                        addToCart(item);
                    }}
                >
                    <Text style={styles.productCartText}>Add</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView>
                <Text style={styles.header}>Hello {userData.name}</Text>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryContainer}
                >
                    {categories.map((category, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.categoryTab,
                                selectedCategory === category && styles.selectedCategoryTab,
                            ]}
                            onPress={() => setSelectedCategory(category)}
                        >
                            <Text style={[
                                styles.categoryTabText,
                                selectedCategory === category && styles.categoryTabTextSelected,
                            ]}>
                                {category}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {selectedCategory === 'All' && deals.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionHeader}>Deals of the day</Text>
                        <FlatList
                            ref={carouselRef}
                            data={deals}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            keyExtractor={item => `${item.id}-deal`}
                            renderItem={renderDeal}
                            onMomentumScrollEnd={ev => {
                                const idx = Math.round(ev.nativeEvent.contentOffset.x / (width * 0.9));
                                setCurrentIndex(idx);
                            }}
                            contentContainerStyle={{ paddingHorizontal: (width - (width * 0.9)) / 2 }}
                        />
                        <View style={styles.pagination}>
                            {deals.map((_, i) => (
                                <View
                                    key={i}
                                    style={i === currentIndex ? styles.activeBar : styles.dot}
                                />
                            ))}
                        </View>
                    </View>
                )}

                <View style={styles.section} key={selectedCategory}>
                    <Text style={styles.sectionHeader}>
                        {selectedCategory === 'All' ? 'All Products' : selectedCategory}
                    </Text>
                    {filteredProducts.length > 0 ? (
                        <FlatList
                            data={filteredProducts}
                            keyExtractor={item => item.id.toString()}
                            numColumns={2}
                            columnWrapperStyle={styles.row}
                            contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 100 }}
                            renderItem={renderProduct}
                            scrollEnabled={false}
                        />
                    ) : (
                        <Text style={styles.noProductsText}>No products found in this category.</Text>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

// BrowseScreen now displays categories
function BrowseScreen({ navigation }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
    const [selectedBrandFilter, setSelectedBrandFilter] = useState('All');
    const [priceRangeFilter, setPriceRangeFilter] = useState({ min: '', max: '' });
    const [allProducts, setAllProducts] = useState([]); // Store all products fetched
    const [filteredBrowseCategories, setFilteredBrowseCategories] = useState(categories); // Categories to display

    // Fetch all products once for brand extraction and filter logic
    useEffect(() => {
        fetch('https://fakestoreapi.com/products')
            .then(res => res.json())
            .then(data => {
                const mappedData = data.map(product => ({
                    ...product,
                    category: mapToCustomCategory(product) || product.category // Use custom or fallback
                })).filter(product => product.category !== null); // Filter out unmapped
                setAllProducts(mappedData);
            })
            .catch(error => console.error("Failed to load products for browse filters:", error));
    }, []);

    // Filter categories based on search query and selected filters
    useEffect(() => {
        let tempCategories = [...categories];

        // Filter by selected category (if not "All")
        if (selectedCategoryFilter !== 'All') {
            tempCategories = tempCategories.filter(cat => cat === selectedCategoryFilter);
        }

        // Apply search query to category names
        if (searchQuery) {
            tempCategories = tempCategories.filter(cat =>
                cat.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Filter categories based on whether they contain products matching brand/price filters
        // This is a complex logic that would usually involve a backend for efficiency.
        // For client-side, we'll check if *any* product in a category matches the filters.
        if (selectedBrandFilter !== 'All' || priceRangeFilter.min || priceRangeFilter.max) {
            const matchingCategories = new Set();
            const min = parseFloat(priceRangeFilter.min);
            const max = parseFloat(priceRangeFilter.max);

            allProducts.forEach(product => {
                let matchesBrand = true;
                if (selectedBrandFilter !== 'All') {
                    matchesBrand = product.title && product.title.toLowerCase().startsWith(selectedBrandFilter.toLowerCase());
                }

                let matchesPrice = true;
                if (!isNaN(min)) {
                    matchesPrice = matchesPrice && product.price >= min;
                }
                if (!isNaN(max)) {
                    matchesPrice = matchesPrice && product.price <= max;
                }

                if (matchesBrand && matchesPrice && tempCategories.includes(product.category)) {
                    matchingCategories.add(product.category);
                }
            });
            tempCategories = Array.from(matchingCategories);
        }


        setFilteredBrowseCategories(tempCategories);
    }, [searchQuery, selectedCategoryFilter, selectedBrandFilter, priceRangeFilter, allProducts]);


    // Helper to map FakeStoreAPI categories to your custom ones
    const mapToCustomCategory = (product) => {
        const title = product.title.toLowerCase();
        const apiCategory = product.category ? product.category.toLowerCase() : '';

        if (title.includes('headphone') || title.includes('speaker') || title.includes('audio')) return 'Audio';
        if (apiCategory.includes('electronics') || title.includes('drone') || title.includes('smartwatch')) return 'Drones + Electronics';
        if (title.includes('camera') || title.includes('video') || title.includes('photo')) return 'Photo + Video';
        if (title.includes('game') || title.includes('vr') || title.includes('playstation') || title.includes('xbox')) return 'Gaming + VR';
        if (title.includes('router') || title.includes('network') || title.includes('ethernet')) return 'Networking';
        if (title.includes('laptop') || title.includes('macbook') || title.includes('pc') || title.includes('computer')) return 'Notebooks + PCs';
        if (title.includes('gpu') || title.includes('graphics card') || title.includes('processor') || title.includes('ram')) return 'PC components';
        if (title.includes('keyboard') || title.includes('mouse') || title.includes('monitor') || title.includes('printer')) return 'Peripherals';
        if (title.includes('phone') || title.includes('tablet') || title.includes('smartphone')) return 'Smartphones + Tablets';
        if (title.includes('adobe') || title.includes('microsoft office') || title.includes('software')) return 'Software solutions';
        if (title.includes('tv') || title.includes('oled') || title.includes('home cinema') || title.includes('projector')) return 'TV + Home cinema';
        return null; // Return null if no mapping is found
    };


    const uniqueBrands = ['All', ...new Set(allProducts.map(p => {
        if (p.title) {
            return p.title.split(' ')[0]; // Basic brand extraction
        }
        return 'Unknown';
    }).filter(brand => brand !== 'Unknown'))];

    const handleApplyFilters = (brand, minPrice, maxPrice, category) => {
        setSelectedBrandFilter(brand);
        setPriceRangeFilter({ min: minPrice, max: maxPrice });
        setSelectedCategoryFilter(category); // Update category filter in BrowseScreen
        setShowFilterModal(false);
    };

    const renderCategoryItem = ({ item }) => (
        <TouchableOpacity
            style={styles.categoryCard}
            onPress={() => navigation.navigate('ProductList', { category: item, initialSearchQuery: searchQuery, initialBrandFilter: selectedBrandFilter, initialPriceRange: priceRangeFilter })}
        >
            <Text style={styles.categoryText}>{item}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.browseContainer}>
            <StatusBar barStyle="dark-content" />
            <Text style={styles.sectionTitle}>Browse Categories</Text>

            <View style={styles.browseSearchContainer}>
                <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.browseSearchInput}
                    placeholder="Search all products..."
                    placeholderTextColor="#999"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                <TouchableOpacity onPress={() => setShowFilterModal(true)} style={styles.filterIcon}>
                    <Ionicons name="options-outline" size={24} color="#333" />
                </TouchableOpacity>
            </View>

            {/* Display current filters applied (similar to ProductListScreen) */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.appliedFiltersScroll}>
                <View style={styles.appliedFiltersContainer}>
                    {searchQuery ? <Text style={styles.appliedFilterTag}>Search: {searchQuery}</Text> : null}
                    {selectedCategoryFilter !== 'All' ? <Text style={styles.appliedFilterTag}>Category: {selectedCategoryFilter}</Text> : null}
                    {selectedBrandFilter !== 'All' ? <Text style={styles.appliedFilterTag}>Brand: {selectedBrandFilter}</Text> : null}
                    {priceRangeFilter.min || priceRangeFilter.max ?
                        <Text style={styles.appliedFilterTag}>Price: ${priceRangeFilter.min || '0'} - ${priceRangeFilter.max || 'Max'}</Text>
                        : null}
                </View>
            </ScrollView>

            {filteredBrowseCategories.length > 0 ? (
                <FlatList
                    data={filteredBrowseCategories}
                    keyExtractor={(item) => item}
                    renderItem={renderCategoryItem}
                    contentContainerStyle={styles.categoryGrid}
                    numColumns={2} // Ensure 2 columns for a compact look
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="folder-open-outline" size={60} color="#ccc" />
                    <Text style={styles.emptyText}>No categories match your filters.</Text>
                </View>
            )}


            {/* Filter Modal for BrowseScreen (includes category selection) */}
            <Modal
                visible={showFilterModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowFilterModal(false)}
            >
                <FilterModalContent
                    onClose={() => setShowFilterModal(false)}
                    categories={categories} // Pass all categories
                    brands={uniqueBrands}
                    currentCategory={selectedCategoryFilter}
                    currentBrand={selectedBrandFilter}
                    currentPriceRange={priceRangeFilter}
                    onApply={handleApplyFilters}
                    onSelectCategory={setSelectedCategoryFilter} // Function to update selectedCategoryFilter
                />
            </Modal>
        </SafeAreaView>
    );
}


// New ProductListScreen to show products for a specific category
function ProductListScreen({ route, navigation }) {
    const { category, initialSearchQuery, initialBrandFilter, initialPriceRange } = route.params;
    const { favorites, toggleFavorite, addToCart } = useContext(AppContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState(initialSearchQuery || '');
    const [displayProducts, setDisplayProducts] = useState([]);


    // Filter states for ProductListScreen (category-specific filters)
    const [selectedBrandFilter, setSelectedBrandFilter] = useState(initialBrandFilter || 'All');
    const [priceRangeFilter, setPriceRangeFilter] = useState(initialPriceRange || { min: '', max: '' });
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [categorySpecificToggles, setCategorySpecificToggles] = useState({}); // For toggle filters

    // Derive unique brands from fetched products for the current category
    const uniqueBrands = ['All', ...new Set(products.map(p => {
        if (p.title) {
            return p.title.split(' ')[0]; // Basic brand extraction
        }
        return 'Unknown';
    }).filter(brand => brand !== 'Unknown'))];

    // Helper to map FakeStoreAPI categories to your custom ones
    const mapToCustomCategory = (product) => {
        const title = product.title.toLowerCase();
        const apiCategory = product.category ? product.category.toLowerCase() : '';

        if (title.includes('headphone') || title.includes('speaker') || title.includes('audio')) return 'Audio';
        if (apiCategory.includes('electronics') || title.includes('drone') || apiCategory.includes('smartwatch')) return 'Drones + Electronics';
        if (title.includes('camera') || title.includes('video') || title.includes('photo')) return 'Photo + Video';
        if (title.includes('game') || title.includes('vr') || title.includes('playstation') || title.includes('xbox')) return 'Gaming + VR';
        if (title.includes('router') || title.includes('network') || title.includes('ethernet')) return 'Networking';
        if (title.includes('laptop') || title.includes('macbook') || title.includes('pc') || title.includes('computer')) return 'Notebooks + PCs';
        if (title.includes('gpu') || title.includes('graphics card') || title.includes('processor') || title.includes('ram')) return 'PC components';
        if (title.includes('keyboard') || title.includes('mouse') || title.includes('monitor') || title.includes('printer')) return 'Peripherals';
        if (title.includes('phone') || title.includes('tablet') || title.includes('smartphone')) return 'Smartphones + Tablets';
        if (title.includes('adobe') || title.includes('microsoft office') || title.includes('software')) return 'Software solutions';
        if (title.includes('tv') || title.includes('oled') || title.includes('home cinema') || title.includes('projector')) return 'TV + Home cinema';
        return null; // Return null if no mapping is found
    };

    useEffect(() => {
        setLoading(true);
        fetch('https://fakestoreapi.com/products')
            .then(res => res.json())
            .then(data => {
                const filtered = data
                    .map(item => {
                        const mapped = mapToCustomCategory(item);
                        // Only include products that map to the selected category
                        if (mapped === category) return { ...item, category: mapped };
                        return null;
                    })
                    .filter(Boolean); // Remove null entries
                setProducts(filtered); // Store all products for this category
                setDisplayProducts(filtered); // Initially display all of them
            })
            .catch(err => {
                console.error(err);
                Alert.alert("Error", "Failed to load products for this category.");
                setProducts([]);
                setDisplayProducts([]);
            })
            .finally(() => setLoading(false));
    }, [category]); // Re-fetch when category changes

    // Apply search and filters
    useEffect(() => {
        let currentFilteredProducts = [...products];

        // Apply search query
        if (searchQuery) {
            currentFilteredProducts = currentFilteredProducts.filter(product =>
                product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                product.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Apply brand filter
        if (selectedBrandFilter !== 'All') {
            currentFilteredProducts = currentFilteredProducts.filter(product =>
                product.title && product.title.toLowerCase().startsWith(selectedBrandFilter.toLowerCase())
            );
        }

        // Apply price range filter
        const min = parseFloat(priceRangeFilter.min);
        const max = parseFloat(priceRangeFilter.max);
        if (!isNaN(min)) {
            currentFilteredProducts = currentFilteredProducts.filter(product => product.price >= min);
        }
        if (!isNaN(max)) {
            currentFilteredProducts = currentFilteredProducts.filter(product => product.price <= max);
        }

        // Apply category-specific toggles
        // This is a dummy implementation. You would expand this based on real product data attributes.
        if (category === 'Audio') {
            if (categorySpecificToggles['Wireless']) {
                currentFilteredProducts = currentFilteredProducts.filter(p => p.title.toLowerCase().includes('wireless'));
            }
            if (categorySpecificToggles['Noise Cancelling']) {
                currentFilteredProducts = currentFilteredProducts.filter(p => p.title.toLowerCase().includes('noise cancelling'));
            }
        }
        if (category === 'Notebooks + PCs') {
            if (categorySpecificToggles['Gaming']) {
                currentFilteredProducts = currentFilteredProducts.filter(p => p.title.toLowerCase().includes('gaming'));
            }
            if (categorySpecificToggles['Touchscreen']) {
                currentFilteredProducts = currentFilteredProducts.filter(p => p.title.toLowerCase().includes('touchscreen'));
            }
        }
        // Add more category-specific filter logic here

        setDisplayProducts(currentFilteredProducts);
    }, [searchQuery, products, selectedBrandFilter, priceRangeFilter, categorySpecificToggles, category]);

    const handleApplyFilters = useCallback((brand, minPrice, maxPrice) => {
        setSelectedBrandFilter(brand);
        setPriceRangeFilter({ min: minPrice, max: maxPrice });
        setShowFilterModal(false);
    }, []);

    const handleToggleSpecificFilter = (filterName, value) => {
        setCategorySpecificToggles(prev => ({
            ...prev,
            [filterName]: value
        }));
    };

    const renderCategorySpecificToggles = () => {
        // Render different toggles based on the current category
        switch (category) {
            case 'Audio':
                return (
                    <View style={styles.categorySpecificFiltersContainer}>
                        <Text style={styles.filterSubheader}>Audio Features:</Text>
                        <View style={styles.toggleRow}>
                            <TouchableOpacity
                                style={[styles.toggleButton, categorySpecificToggles['Wireless'] && styles.toggleButtonActive]}
                                onPress={() => handleToggleSpecificFilter('Wireless', !categorySpecificToggles['Wireless'])}
                            >
                                <Text style={categorySpecificToggles['Wireless'] ? styles.toggleButtonTextActive : styles.toggleButtonText}>Wireless</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.toggleButton, categorySpecificToggles['Noise Cancelling'] && styles.toggleButtonActive]}
                                onPress={() => handleToggleSpecificFilter('Noise Cancelling', !categorySpecificToggles['Noise Cancelling'])}
                            >
                                <Text style={categorySpecificToggles['Noise Cancelling'] ? styles.toggleButtonTextActive : styles.toggleButtonText}>Noise Cancelling</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                );
            case 'Notebooks + PCs':
                return (
                    <View style={styles.categorySpecificFiltersContainer}>
                        <Text style={styles.filterSubheader}>Laptop Features:</Text>
                        <View style={styles.toggleRow}>
                            <TouchableOpacity
                                style={[styles.toggleButton, categorySpecificToggles['Gaming'] && styles.toggleButtonActive]}
                                onPress={() => handleToggleSpecificFilter('Gaming', !categorySpecificToggles['Gaming'])}
                            >
                                <Text style={categorySpecificToggles['Gaming'] ? styles.toggleButtonTextActive : styles.toggleButtonText}>Gaming</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.toggleButton, categorySpecificToggles['Touchscreen'] && styles.toggleButtonActive]}
                                onPress={() => handleToggleSpecificFilter('Touchscreen', !categorySpecificToggles['Touchscreen'])}
                            >
                                <Text style={categorySpecificToggles['Touchscreen'] ? styles.toggleButtonTextActive : styles.toggleButtonText}>Touchscreen</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                );
            default:
                return null;
        }
    };


    const renderProductItem = ({ item }) => (
        <TouchableOpacity
            style={styles.productCard}
            onPress={() => navigation.navigate('ProductView', { product: item })}
        >
            <Image source={{ uri: item.image }} style={styles.productImage} />
            <Text numberOfLines={2} style={styles.productTitle}>{item.title}</Text>
            <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
            <View style={styles.productActions}>
                <TouchableOpacity onPress={() => toggleFavorite(item)}>
                    <Ionicons
                        name={favorites.some(f => f.id === item.id) ? 'heart' : 'heart-outline'}
                        size={20}
                        color="red"
                    />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => addToCart(item)}>
                    <Ionicons name="cart" size={20} color="green" />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.browseContainer}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.productListHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.productListTitle}>{category} Products</Text>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.browseSearchContainer}>
                <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.browseSearchInput}
                    placeholder={`Search in ${category}...`}
                    placeholderTextColor="#999"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                <TouchableOpacity onPress={() => setShowFilterModal(true)} style={styles.filterIcon}>
                    <Ionicons name="options-outline" size={24} color="#333" />
                </TouchableOpacity>
            </View>

            {/* Display current filters applied */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.appliedFiltersScroll}>
                <View style={styles.appliedFiltersContainer}>
                    {searchQuery ? <Text style={styles.appliedFilterTag}>Search: {searchQuery}</Text> : null}
                    {selectedBrandFilter !== 'All' ? <Text style={styles.appliedFilterTag}>Brand: {selectedBrandFilter}</Text> : null}
                    {priceRangeFilter.min || priceRangeFilter.max ?
                        <Text style={styles.appliedFilterTag}>Price: ${priceRangeFilter.min || '0'} - ${priceRangeFilter.max || 'Max'}</Text>
                        : null}
                    {Object.entries(categorySpecificToggles).map(([key, value]) =>
                        value ? <Text key={key} style={styles.appliedFilterTag}>{key}</Text> : null
                    )}
                </View>
            </ScrollView>

            {/* Category-specific filters when a category is selected */}
            {renderCategorySpecificToggles()}

            {loading ? (
                <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />
            ) : (
                displayProducts.length > 0 ? (
                    <FlatList
                        data={displayProducts}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderProductItem}
                        numColumns={2}
                        contentContainerStyle={styles.productGrid}
                    />
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cube-outline" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>No products found matching your criteria.</Text>
                    </View>
                )
            )}

            {/* Filter Modal for Brand and Price */}
            <Modal
                visible={showFilterModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowFilterModal(false)}
            >
                <FilterModalContent
                    onClose={() => setShowFilterModal(false)}
                    brands={uniqueBrands}
                    currentBrand={selectedBrandFilter}
                    currentPriceRange={priceRangeFilter}
                    onApply={handleApplyFilters}
                    categories={[]} // No category selection in ProductList's modal
                    currentCategory={null}
                    onSelectCategory={() => { }}
                />
            </Modal>
        </SafeAreaView>
    );
}

// Separate component for the Filter Modal content (reused)
const FilterModalContent = ({ onClose, categories, brands, currentCategory, currentBrand, currentPriceRange, onApply, onSelectCategory }) => {
    const [tempCategory, setTempCategory] = useState(currentCategory);
    const [tempBrand, setTempBrand] = useState(currentBrand);
    const [tempMinPrice, setTempMinPrice] = useState(currentPriceRange.min);
    const [tempMaxPrice, setTempMaxPrice] = useState(currentPriceRange.max);

    // Determines if categories section should be visible
    const showCategories = categories && categories.length > 0;

    return (
        <View style={styles.filterModalOverlay}>
            <View style={styles.filterModalContainer}>
                <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Filter Products</Text>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={24} color="#000" />
                    </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalContent}>
                    {showCategories && (
                        <>
                            <Text style={styles.filterSectionTitle}>Category</Text>
                            <View style={styles.filterOptionsContainer}>
                                <TouchableOpacity
                                    style={[styles.filterOptionButton, tempCategory === 'All' && styles.filterOptionButtonActive]}
                                    onPress={() => setTempCategory('All')}
                                >
                                    <Text style={[styles.filterOptionText, tempCategory === 'All' && styles.filterOptionTextActive]}>All</Text>
                                </TouchableOpacity>
                                {categories.map((cat, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={[styles.filterOptionButton, tempCategory === cat && styles.filterOptionButtonActive]}
                                        onPress={() => setTempCategory(cat)}
                                    >
                                        <Text style={[styles.filterOptionText, tempCategory === cat && styles.filterOptionTextActive]}>{cat}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </>
                    )}


                    <Text style={styles.filterSectionTitle}>Brand</Text>
                    <View style={styles.filterOptionsContainer}>
                        {brands.map((brand, index) => (
                            <TouchableOpacity
                                key={index}
                                style={[styles.filterOptionButton, tempBrand === brand && styles.filterOptionButtonActive]}
                                onPress={() => setTempBrand(brand)}
                            >
                                <Text style={[styles.filterOptionText, tempBrand === brand && styles.filterOptionTextActive]}>{brand}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={styles.filterSectionTitle}>Price Range</Text>
                    <View style={styles.priceInputContainer}>
                        <TextInput
                            style={styles.priceInput}
                            placeholder="Min Price"
                            keyboardType="numeric"
                            value={tempMinPrice}
                            onChangeText={setTempMinPrice}
                        />
                        <Text style={styles.priceSeparator}>-</Text>
                        <TextInput
                            style={styles.priceInput}
                            placeholder="Max Price"
                            keyboardType="numeric"
                            value={tempMaxPrice}
                            onChangeText={setTempMaxPrice}
                        />
                    </View>
                </ScrollView>

                <View style={styles.modalFooter}>
                    <TouchableOpacity
                        style={styles.applyFilterButton}
                        onPress={() => {
                            if (showCategories) {
                                onSelectCategory(tempCategory); // Only call if categories are shown (BrowseScreen's modal)
                            }
                            onApply(tempBrand, tempMinPrice, tempMaxPrice, tempCategory); // Pass tempCategory
                        }}
                    >
                        <Text style={styles.applyFilterButtonText}>Apply Filters</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};


function FavoritesScreen({ navigation }) {
    const { favorites, removeFromFavorites, addToCart } = React.useContext(AppContext);

    const renderFavorite = ({ item }) => (
        <TouchableOpacity
            style={styles.favoriteCard}
            onPress={() => navigation.navigate('ProductView', { product: item })}
        >
            <Image source={{ uri: item.image }} style={styles.favoriteImage} />
            <View style={styles.favoriteDetails}>
                <Text style={styles.favoriteTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.favoritePrice}>${item.price.toFixed(2)}</Text>
                <View style={styles.favoriteActions}>
                    <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => removeFromFavorites(item.id)}
                    >
                        <Text style={styles.removeButtonText}>Remove</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.addToCartButton}
                        onPress={() => addToCart(item)}
                    >
                        <Text style={styles.addToCartText}>Add to Cart</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <Text style={styles.sectionHeader}>Your Favorites</Text>
            {favorites.length > 0 ? (
                <FlatList
                    data={favorites}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderFavorite}
                    contentContainerStyle={styles.favoritesListContent}
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="heart-outline" size={60} color="#ccc" />
                    <Text style={styles.emptyText}>Your favorites list is empty</Text>
                    <Text style={styles.emptySubtext}>Tap the heart icon on products to add them here</Text>
                </View>
            )}
        </SafeAreaView>
    );
}

function CartScreen({ navigation }) {
    const { cart, updateQuantity, cartTotal, setLatestOrder } = React.useContext(AppContext);
    const [showCheckout, setShowCheckout] = useState(false);

    const handlePlaceOrder = () => {
        // Simulate order placement
        const orderId = Date.now().toString();
        const orderDetails = {
            id: orderId,
            items: cart,
            total: cartTotal,
            deliveryDate: '3 working days',
            status: 'Order Placed',
            timestamp: new Date().toISOString(),
        };
        setLatestOrder(orderDetails); // Store the latest order in context

        // Clear cart
        updateQuantity(null, 0); // Clear all items by passing null and 0 quantity

        setShowCheckout(false);
        Alert.alert("Order Placed!", "Your order has been placed successfully. You can track its status in the Profile tab.");
        navigation.navigate('Profile'); // Navigate to Profile to show order status
    };

    const renderCartItem = ({ item }) => (
        <View style={styles.cartItem}>
            <Image source={{ uri: item.image }} style={styles.cartImage} />
            <View style={styles.cartDetails}>
                <Text style={styles.cartTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.cartPrice}>${item.price.toFixed(2)}</Text>
                <View style={styles.quantityContainer}>
                    <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                        <Text style={styles.quantityButtonText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.quantityText}>{item.quantity}</Text>
                    <TouchableOpacity
                        style={styles.quantityButton}
                        onPress={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                        <Text style={styles.quantityButtonText}>+</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <TouchableOpacity
                style={styles.removeCartItem}
                onPress={() => updateQuantity(item.id, 0)}
            >
                <Ionicons name="trash-outline" size={20} color="#ff4444" />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {cart.length > 0 ? (
                <>
                    <FlatList
                        data={cart}
                        keyExtractor={item => item.id.toString()}
                        renderItem={renderCartItem}
                        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                    />
                    <View style={styles.cartFooter}>
                        <View style={styles.totalContainer}>
                            <Text style={styles.totalText}>Total:</Text>
                            <Text style={styles.totalAmount}>${cartTotal.toFixed(2)}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.checkoutButton}
                            onPress={() => setShowCheckout(true)}
                        >
                            <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
                        </TouchableOpacity>
                    </View>
                </>
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="cart-outline" size={60} color="#ccc" />
                    <Text style={styles.emptyText}>Your cart is empty</Text>
                    <Text style={styles.emptySubtext}>Add some products to get started</Text>
                </View>
            )}

            <Modal
                visible={showCheckout}
                animationType="slide"
                transparent={false}
                onRequestClose={() => setShowCheckout(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Checkout</Text>
                        <TouchableOpacity onPress={() => setShowCheckout(false)}>
                            <Ionicons name="close" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalContent}>
                        <Text style={styles.checkoutSectionTitle}>Delivery Address</Text>
                        <View style={styles.checkoutCard}>
                            <Text style={styles.checkoutText}>{userData.name}</Text>
                            <Text style={styles.checkoutText}>{userData.address}</Text>
                            <TouchableOpacity style={styles.changeButton}>
                                <Text style={styles.changeButtonText}>Change</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.checkoutSectionTitle}>Payment Method</Text>
                        <View style={styles.checkoutCard}>
                            <Ionicons name="card-outline" size={24} color="#000" />
                            <Text style={styles.checkoutText}>{userData.paymentMethod}</Text>
                            <TouchableOpacity style={styles.changeButton}>
                                <Text style={styles.changeButtonText}>Change</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.checkoutSectionTitle}>Order Summary</Text>
                        <View style={styles.orderSummary}>
                            {cart.map(item => (
                                <View key={item.id} style={styles.orderItem}>
                                    <Image source={{ uri: item.image }} style={styles.orderImage} />
                                    <View style={styles.orderDetails}>
                                        <Text style={styles.orderTitle} numberOfLines={1}>{item.title}</Text>
                                        <Text style={styles.orderPrice}>${item.price.toFixed(2)} × {item.quantity}</Text>
                                    </View>
                                    <Text style={styles.orderTotal}>${(item.price * item.quantity).toFixed(2)}</Text>
                                </View>
                            ))}
                        </View>

                        <View style={styles.summaryTotal}>
                            <Text style={styles.summaryText}>Subtotal</Text>
                            <Text style={styles.summaryAmount}>${cartTotal.toFixed(2)}</Text>
                        </View>
                        <View style={styles.summaryTotal}>
                            <Text style={styles.summaryText}>Shipping</Text>
                            <Text style={styles.summaryAmount}>$0.00</Text>
                        </View>
                        <View style={styles.summaryTotal}>
                            <Text style={styles.summaryText}>Tax</Text>
                            <Text style={styles.summaryAmount}>$0.00</Text>
                        </View>
                        <View style={[styles.summaryTotal, { marginTop: 8 }]}>
                            <Text style={styles.summaryTotalText}>Total</Text>
                            <Text style={styles.summaryTotalAmount}>${cartTotal.toFixed(2)}</Text>
                        </View>
                    </ScrollView>

                    <View style={styles.modalFooter}>
                        <TouchableOpacity
                            style={styles.placeOrderButton}
                            onPress={handlePlaceOrder}
                        >
                            <Text style={styles.placeOrderButtonText}>Place Order</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

function ProductViewScreen({ route }) {
    const { product } = route.params;
    const { favorites, addToCart, toggleFavorite } = React.useContext(AppContext);
    const navigation = useNavigation();

    return (
        <SafeAreaView style={styles.productViewContainer}>
            <View style={styles.productViewHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => toggleFavorite(product)}>
                    <Ionicons
                        name={favorites.some(fav => fav.id === product.id) ? 'heart' : 'heart-outline'}
                        size={24}
                        color={favorites.some(fav => fav.id === product.id) ? 'red' : '#000'}
                    />
                </TouchableOpacity>
            </View>

            <ScrollView>
                <Image source={{ uri: product.image }} style={styles.productViewImage} />

                <View style={styles.productViewDetails}>
                    <Text style={styles.productViewTitle}>{product.title}</Text>
                    <Text style={styles.productViewCategory}>{product.category}</Text>

                    <View style={styles.productViewRating}>
                        <Ionicons name="star" size={16} color="#FFD700" />
                        <Text style={styles.ratingText}>{product.rating?.rate || '4.5'}</Text>
                        <Text style={styles.ratingCount}>({product.rating?.count || '100'} reviews)</Text>
                    </View>

                    <Text style={styles.productViewPrice}>${product.price.toFixed(2)}</Text>

                    <Text style={styles.productViewDescription}>{product.description}</Text>
                </View>
            </ScrollView>

            <View style={styles.productViewFooter}>
                <TouchableOpacity
                    style={styles.addToCartButtonFull}
                    onPress={() => {
                        addToCart(product);
                        navigation.navigate('Cart');
                    }}
                >
                    <Text style={styles.addToCartTextFull}>Add to Cart</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

function ProfileScreen() {
    const { latestOrder, updateOrderStatus } = useContext(AppContext);
    const [currentOrderStatus, setCurrentOrderStatus] = useState(latestOrder ? latestOrder.status : null);

    useEffect(() => {
        if (latestOrder && latestOrder.status !== 'Delivered') {
            setCurrentOrderStatus(latestOrder.status); // Initialize with actual order status

            const statuses = ['Order Placed', 'Getting Packed', 'Dispatched', 'On the Way', 'Delivered'];
            let currentStatusIndex = statuses.indexOf(latestOrder.status);

            const interval = setInterval(() => {
                currentStatusIndex++;
                if (currentStatusIndex < statuses.length) {
                    const nextStatus = statuses[currentStatusIndex];
                    setCurrentOrderStatus(nextStatus);
                    updateOrderStatus(latestOrder.id, nextStatus); // Update in context
                } else {
                    clearInterval(interval);
                }
            }, 5000); // Change status every 5 seconds

            return () => clearInterval(interval);
        }
    }, [latestOrder, updateOrderStatus]);


    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={styles.profileContainer}>
                <View style={styles.profileHeader}>
                    <View style={styles.profileImageContainer}>
                        <Ionicons name="person" size={60} color="#fff" />
                    </View>
                    <Text style={styles.profileName}>{userData.name}</Text>
                    <Text style={styles.profileEmail}>{userData.email}</Text>
                    <Text style={styles.profileJoinDate}>{userData.joinDate}</Text>
                </View>

                <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>Account Information</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <Ionicons name="location-outline" size={20} color="#666" />
                            <Text style={styles.infoText}>{userData.address}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Ionicons name="card-outline" size={20} color="#666" />
                            <Text style={styles.infoText}>{userData.paymentMethod}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>Order History</Text>
                    {latestOrder ? (
                        <View style={styles.orderCard}>
                            <Text style={styles.orderTitle}>Latest Order #{latestOrder.id}</Text>
                            <Text style={styles.orderSubtitle}>Total: ${latestOrder.total.toFixed(2)}</Text>
                            <Text style={styles.orderSubtitle}>Estimated Delivery: {latestOrder.deliveryDate}</Text>
                            <View style={{ marginTop: 15, alignItems: 'center' }}>
                                <OrderStatusAnimation status={currentOrderStatus} />
                                <Text style={styles.currentStatusText}>Current Status: {currentOrderStatus}</Text>
                            </View>
                            <TouchableOpacity style={styles.viewAllButton}>
                                <Text style={styles.viewAllButtonText}>View Details</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.orderCard}>
                            <Text style={styles.orderTitle}>No recent orders</Text>
                            <Text style={styles.orderSubtitle}>Place an order to see its status here.</Text>
                        </View>
                    )}

                </View>

                <View style={styles.profileSection}>
                    <Text style={styles.sectionTitle}>Settings</Text>
                    <TouchableOpacity style={styles.settingItem}>
                        <Ionicons name="notifications-outline" size={20} color="#000" />
                        <Text style={styles.settingText}>Notifications</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.settingItem}>
                        <Ionicons name="lock-closed-outline" size={20} color="#000" />
                        <Text style={styles.settingText}>Privacy</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.settingItem}>
                        <Ionicons name="help-circle-outline" size={20} color="#000" />
                        <Text style={styles.settingText}>Help & Support</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.settingItem}>
                        <Ionicons name="log-out-outline" size={20} color="#000" />
                        <Text style={styles.settingText}>Log Out</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Browse') {
                        iconName = focused ? 'search' : 'search-outline';
                    } else if (route.name === 'Favorites') {
                        iconName = focused ? 'heart' : 'heart-outline';
                    } else if (route.name === 'Cart') {
                        iconName = focused ? 'cart' : 'cart-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#000',
                tabBarInactiveTintColor: 'gray',
                tabBarStyle: {
                    paddingBottom: 5,
                    height: 60,
                },
                headerShown: false
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Browse" component={BrowseScreen} />
            <Tab.Screen name="Favorites" component={FavoritesScreen} />
            <Tab.Screen name="Cart" component={CartScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
}

export default function App() {
    const [favorites, setFavorites] = useState([]);
    const [cart, setCart] = useState([]);
    const [latestOrder, setLatestOrder] = useState(null); // New state for latest order

    const addToCart = useCallback((product) => {
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.id === product.id);
            if (existingItem) {
                return prevCart.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            } else {
                return [...prevCart, { ...product, quantity: 1 }];
            }
        });
    }, []);

    const updateQuantity = useCallback((productId, newQuantity) => {
        setCart(prevCart => {
            if (newQuantity <= 0) {
                return prevCart.filter(item => item.id !== productId);
            }
            // If productId is null/undefined, it means clear all items (used for checkout)
            if (!productId) {
                return [];
            }
            return prevCart.map(item =>
                item.id === productId ? { ...item, quantity: newQuantity } : item
            );
        });
    }, []);

    const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

    const toggleFavorite = useCallback((product) => {
        setFavorites(prevFavorites => {
            const isFavorited = prevFavorites.some(fav => fav.id === product.id);
            if (isFavorited) {
                return prevFavorites.filter(fav => fav.id !== product.id);
            } else {
                return [...prevFavorites, product];
            }
        });
    }, []);

    const removeFromFavorites = useCallback((productId) => {
        setFavorites(prevFavorites => prevFavorites.filter(item => item.id !== productId));
    }, []);

    const updateOrderStatus = useCallback((orderId, newStatus) => {
        // In a real app, this would update a list of orders.
        // For simplicity, we just update the latestOrder.
        setLatestOrder(prevOrder => {
            if (prevOrder && prevOrder.id === orderId) {
                return { ...prevOrder, status: newStatus };
            }
            return prevOrder;
        });
    }, []);


    return (
        <AppContext.Provider value={{
            favorites, cart, addToCart, updateQuantity, cartTotal,
            toggleFavorite, removeFromFavorites,
            latestOrder, setLatestOrder, updateOrderStatus // Provide order states
        }}>
            <NavigationContainer>
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="Main" component={MainTabs} />
                    <Stack.Screen name="ProductView" component={ProductViewScreen} />
                    <Stack.Screen name="ProductList" component={ProductListScreen} />
                </Stack.Navigator>
            </NavigationContainer>
        </AppContext.Provider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f8f8',
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        fontSize: 26,
        fontWeight: 'bold',
        padding: 16,
        paddingBottom: 0,
        color: '#333',
    },
    categoryContainer: {
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    categoryTab: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#e0e0e0',
        marginRight: 10,
    },
    selectedCategoryTab: {
        backgroundColor: '#000',
    },
    categoryTabText: {
        color: '#333',
        fontWeight: '600',
    },
    categoryTabTextSelected: {
        color: '#fff',
    },
    section: {
        marginTop: 20,
    },
    sectionHeader: {
        fontSize: 22,
        fontWeight: 'bold',
        paddingHorizontal: 16,
        marginBottom: 15,
        color: '#333',
    },
    dealCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        marginHorizontal: 10,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        marginBottom: 10,
        position: 'relative',
        flexDirection: 'row',
        alignItems: 'center',
        height: 180,
        overflow: 'hidden',
    },
    dealImageLeft: {
        width: '50%',
        height: '100%',
        resizeMode: 'contain',
        backgroundColor: '#f0f0f0',
        borderTopLeftRadius: 10,
        borderBottomLeftRadius: 10,
    },
    dealMetadataContainerRight: {
        flex: 1,
        padding: 12,
        justifyContent: 'space-between',
    },
    dealCategory: {
        fontSize: 13,
        color: '#888',
        marginBottom: 4,
    },
    dealTitleRight: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    discounted: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'red',
        marginRight: 8,
    },
    original: {
        fontSize: 14,
        color: '#888',
        textDecorationLine: 'line-through',
    },
    addToCartButtonDeal: {
        backgroundColor: '#000',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 5,
        alignSelf: 'flex-start',
    },
    addToCartText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    heartIcon: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderRadius: 15,
        padding: 5,
        zIndex: 1,
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 10,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ccc',
        marginHorizontal: 4,
    },
    activeBar: {
        width: 25,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#000',
        marginHorizontal: 4,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: 10,
        paddingHorizontal: 5,
    },
    productCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        width: '47%',
        margin: '1.5%',
        padding: 10,
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        justifyContent: 'space-between',
    },
    productImage: {
        width: '100%',
        height: 120,
        resizeMode: 'contain',
        marginBottom: 10,
        backgroundColor: '#f0f0f0',
    },
    productTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 5,
        color: '#333',
    },
    productPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 10,
    },
    productActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 5,
        alignItems: 'center',
    },
    productHeart: {
        padding: 5,
    },
    productCartButton: {
        backgroundColor: '#000',
        paddingVertical: 5,
        paddingHorizontal: 12,
        borderRadius: 5,
    },
    productCartText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    noProductsText: {
        textAlign: 'center',
        marginTop: 20,
        fontSize: 16,
        color: '#666',
    },
    browseContainer: {
        flex: 1,
        backgroundColor: '#f8f8f8',
        paddingTop: StatusBar.currentHeight,
    },
    browseSearchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 10,
        marginHorizontal: 16,
        paddingHorizontal: 10,
        marginVertical: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    searchIcon: {
        marginRight: 8,
    },
    browseSearchInput: {
        flex: 1,
        height: 40,
        color: '#333',
    },
    filterIcon: {
        marginLeft: 10,
        padding: 5,
    },
    categoryCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 20,
        margin: 8,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        minHeight: 100,
        aspectRatio: 1, // Make cards square
    },
    categoryGrid: {
        paddingHorizontal: 8,
        paddingBottom: 20,
        justifyContent: 'space-between', // Distribute items evenly
    },
    categoryText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        textAlign: 'center',
    },
    backButton: {
        padding: 16,
    },
    backText: {
        fontSize: 16,
        color: '#007AFF',
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        paddingHorizontal: 16,
        marginVertical: 15,
        color: '#333',
    },
    productGrid: {
        paddingHorizontal: 10,
        paddingBottom: 20,
    },
    // Favorites Tab Specific Styles
    favoritesListContent: {
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 100, // Ensure content is not cut off by tab bar
    },
    favoriteCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 10,
        marginBottom: 12,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        overflow: 'hidden',
        alignItems: 'center', // Vertically align items
        paddingRight: 10, // Added padding for remove button if it's on right
    },
    favoriteImage: {
        width: 90, // Slightly smaller image
        height: 90,
        resizeMode: 'contain',
        backgroundColor: '#f0f0f0',
        marginRight: 10,
    },
    favoriteDetails: {
        flex: 1,
        paddingVertical: 5, // Reduced vertical padding
        justifyContent: 'space-between',
    },
    favoriteTitle: {
        fontSize: 15, // Slightly smaller font
        fontWeight: 'bold',
        color: '#333',
    },
    favoritePrice: {
        fontSize: 14, // Slightly smaller font
        color: '#000',
        fontWeight: '600',
        marginTop: 5, // Spacing
    },
    favoriteActions: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        marginTop: 10, // Spacing
    },
    removeButton: {
        backgroundColor: '#ff4444',
        paddingVertical: 5, // Reduced padding
        paddingHorizontal: 10,
        borderRadius: 5,
        marginRight: 8, // Spacing
    },
    removeButtonText: {
        color: '#fff',
        fontSize: 12, // Reduced font size
        fontWeight: 'bold',
    },
    addToCartButton: {
        backgroundColor: '#007AFF', // Example color
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 5,
    },
    addToCartText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#555',
        marginTop: 10,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        marginTop: 5,
    },
    cartItem: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 10,
        marginBottom: 12,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        overflow: 'hidden',
        alignItems: 'center',
        paddingRight: 10,
    },
    cartImage: {
        width: 80,
        height: 80,
        resizeMode: 'contain',
        backgroundColor: '#f0f0f0',
    },
    cartDetails: {
        flex: 1,
        padding: 10,
        justifyContent: 'center',
    },
    cartTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    cartPrice: {
        fontSize: 14,
        color: '#000',
        fontWeight: '600',
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    quantityButton: {
        backgroundColor: '#e0e0e0',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    quantityButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    quantityText: {
        marginHorizontal: 10,
        fontSize: 15,
        fontWeight: 'bold',
        color: '#333',
    },
    removeCartItem: {
        padding: 10,
    },
    cartFooter: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    totalText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
    },
    checkoutButton: {
        backgroundColor: '#000',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    checkoutButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#f8f8f8',
        paddingTop: StatusBar.currentHeight,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    modalContent: {
        padding: 16,
    },
    checkoutSectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
        marginTop: 15,
    },
    checkoutCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    checkoutText: {
        fontSize: 16,
        color: '#555',
        marginLeft: 10,
    },
    changeButton: {
        backgroundColor: '#e0e0e0',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 5,
    },
    changeButtonText: {
        fontSize: 13,
        color: '#000',
    },
    orderSummary: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    orderItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    orderImage: {
        width: 50,
        height: 50,
        resizeMode: 'contain',
        marginRight: 10,
        backgroundColor: '#f0f0f0',
    },
    orderDetails: {
        flex: 1,
    },
    orderTitle: {
        fontSize: 15,
        color: '#333',
    },
    orderPrice: {
        fontSize: 14,
        color: '#666',
    },
    orderTotal: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#000',
    },
    summaryTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 5,
    },
    summaryText: {
        fontSize: 16,
        color: '#555',
    },
    summaryAmount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    summaryTotalText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
    },
    summaryTotalAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000',
    },
    modalFooter: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        backgroundColor: '#fff',
    },
    placeOrderButton: {
        backgroundColor: '#000',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    placeOrderButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    productViewContainer: {
        flex: 1,
        backgroundColor: '#f8f8f8',
        paddingTop: StatusBar.currentHeight,
    },
    productViewHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    productViewImage: {
        width: '100%',
        height: 300,
        resizeMode: 'contain',
        backgroundColor: '#fff',
        marginBottom: 10,
    },
    productViewDetails: {
        padding: 16,
    },
    productViewTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    productViewCategory: {
        fontSize: 16,
        color: '#888',
        marginBottom: 8,
    },
    productViewRating: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    ratingText: {
        fontSize: 16,
        color: '#000',
        marginLeft: 5,
    },
    ratingCount: {
        fontSize: 14,
        color: '#888',
        marginLeft: 5,
    },
    productViewPrice: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#000',
        marginBottom: 15,
    },
    productViewDescription: {
        fontSize: 16,
        color: '#555',
        lineHeight: 24,
    },
    productViewFooter: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        backgroundColor: '#fff',
    },
    addToCartButtonFull: {
        backgroundColor: '#000',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    addToCartTextFull: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    profileContainer: {
        paddingBottom: 20,
    },
    profileHeader: {
        backgroundColor: '#000',
        padding: 30,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: 20,
    },
    profileImageContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#555',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        borderWidth: 3,
        borderColor: '#fff',
    },
    profileName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 10,
    },
    profileEmail: {
        fontSize: 16,
        color: '#eee',
        marginTop: 5,
    },
    profileJoinDate: {
        fontSize: 14,
        color: '#ccc',
        marginTop: 5,
    },
    profileSection: {
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    infoText: {
        fontSize: 16,
        color: '#555',
        marginLeft: 10,
    },
    orderCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    orderTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    orderSubtitle: {
        fontSize: 14,
        color: '#888',
        marginTop: 5,
    },
    viewAllButton: {
        backgroundColor: '#eee',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 5,
        alignSelf: 'flex-start',
        marginTop: 10,
    },
    viewAllButtonText: {
        fontSize: 14,
        color: '#000',
        fontWeight: 'bold',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        marginBottom: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    settingText: {
        flex: 1,
        fontSize: 16,
        color: '#333',
        marginLeft: 10,
    },
    filterModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    filterModalContainer: {
        backgroundColor: '#f8f8f8',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
        paddingBottom: 20,
    },
    filterSectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 15,
        marginBottom: 10,
        paddingHorizontal: 16,
    },
    filterOptionsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
    },
    filterOptionButton: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ccc',
        marginRight: 10,
        marginBottom: 10,
    },
    filterOptionButtonActive: {
        backgroundColor: '#000',
        borderColor: '#000',
    },
    filterOptionText: {
        color: '#333',
        fontSize: 14,
    },
    filterOptionTextActive: {
        color: '#fff',
    },
    priceInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 10,
    },
    priceInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 10,
        height: 40,
        marginHorizontal: 5,
        color: '#333',
    },
    priceSeparator: {
        fontSize: 16,
        color: '#555',
    },
    applyFilterButton: {
        backgroundColor: '#000',
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginHorizontal: 16,
        marginTop: 10,
    },
    applyFilterButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    appliedFiltersContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        marginTop: 10,
    },
    appliedFilterTag: {
        backgroundColor: '#e0e0e0',
        borderRadius: 15,
        paddingVertical: 5,
        paddingHorizontal: 10,
        marginRight: 8,
        marginBottom: 8,
        fontSize: 12,
        color: '#555',
    },
    categorySpecificFiltersContainer: {
        paddingHorizontal: 16,
        marginTop: 10,
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 15,
    },
    filterSubheader: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    toggleButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#ccc',
        marginRight: 8,
        marginBottom: 8,
        alignSelf: 'flex-start',
    },
    toggleButtonActive: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    toggleButtonText: {
        color: '#555',
        fontSize: 13,
    },
    toggleButtonTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    },
    productListHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    productListTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
        textAlign: 'center',
    },
    toggleRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 5,
    },
    appliedFiltersScroll: {
        maxHeight: 40,
        marginBottom: 5,
    },
    // Order Status Animation Styles
    animationContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        borderRadius: 10,
        backgroundColor: '#fff',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        marginBottom: 15,
    },
    animationText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 10,
    },
    currentStatusText: {
        fontSize: 16,
        color: '#666',
        marginTop: 5,
        textAlign: 'center',
    }
});