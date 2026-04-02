import React, { useState, useCallback } from "react";
import { 
  View, Text, StyleSheet, FlatList, Image, 
  TouchableOpacity, TextInput, ScrollView, SafeAreaView, ActivityIndicator,
  Modal, Alert 
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useFocusEffect } from "@react-navigation/native";

interface Product {
  _id: string;
  name: string;
  price: number;
  image: string;
  category?: string;
}

export default function Index() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState("All");
  const [cartCount, setCartCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [filterVisible, setFilterVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [actionVisible, setActionVisible] = useState(false);

  const categories = ["All", "Men", "Women", "Kids", "Accessories"];

  useFocusEffect(
    useCallback(() => {
      const loadAllData = async () => {
        try {
          const res = await axios.get("http://10.133.225.21:5000/products");
          const data = Array.isArray(res.data) ? res.data : [];
          setProducts(data);
          setFiltered(data);

          const savedCart = await AsyncStorage.getItem("cart");
          if (savedCart) {
            const cartItems = JSON.parse(savedCart);
            const totalQty = cartItems.reduce((acc: number, item: any) => acc + (Number(item.qty) || 0), 0);
            setCartCount(totalQty);
          }
        } catch (err) {
          console.error("Home Load Error:", err);
        } finally {
          setLoading(false);
        }
      };
      loadAllData();
    }, [])
  );

  const handleFilter = (text: string, category: string) => {
    setSearch(text);
    setActiveCat(category);
    let result = [...products];
    if (category !== "All") {
      result = result.filter((p) => p.category?.toLowerCase() === category.toLowerCase());
    }
    if (text) {
      result = result.filter((p) => p.name?.toLowerCase().includes(text.toLowerCase()));
    }
    setFiltered(result);
  };

  // Sort Logic for Filter Menu
  const sortProducts = (type: 'low' | 'high' | 'name') => {
    let sorted = [...filtered];
    if (type === 'low') sorted.sort((a, b) => a.price - b.price);
    if (type === 'high') sorted.sort((a, b) => b.price - a.price);
    if (type === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    setFiltered(sorted);
    setFilterVisible(false);
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#0e5ad4" /></View>;

  return (
    <SafeAreaView style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.headerContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.logo}>FASHION</Text>
          <View style={styles.iconGroup}>
            <TouchableOpacity onPress={() => router.push("/profile" as any)}><Text style={{fontSize: 26}}>👤</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/cart" as any)} style={{marginLeft: 20}}>
              <Text style={{fontSize: 26}}>🛒</Text>
              {cartCount > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{cartCount}</Text></View>}
            </TouchableOpacity>
          </View>
        </View>
        <TextInput 
          style={styles.searchBar} 
          placeholder="Search products..." 
          value={search} 
          onChangeText={(t) => handleFilter(t, activeCat)} 
        />
      </View>

      <View style={styles.catWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScrollContent}>
          {categories.map((c) => (
            <TouchableOpacity key={c} onPress={() => handleFilter(search, c)} style={[styles.catBtn, activeCat === c && styles.catBtnActive]}>
              <Text style={[styles.catText, activeCat === c && styles.catTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        numColumns={2}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.productCard} onPress={() => router.push(`/product/${item._id}` as any)}>
            <Image source={{ uri: item.image }} style={styles.productImg} />
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.productPrice}>₹{item.price}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* --- TASK BAR / BOTTOM NAV --- */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/" as any)}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setFilterVisible(true)}>
          <Text style={styles.navIcon}>🔍</Text>
          <Text style={styles.navText}>Filter</Text>
        </TouchableOpacity>

        {/* PLUS SYMBOL ACTION */}
        <TouchableOpacity style={styles.fab} onPress={() => setActionVisible(true)}>
          <Text style={{fontSize: 30, color: '#fff'}}>+</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => router.push("/profile" as any)}>
          <Text style={styles.navIcon}>📋</Text>
          <Text style={styles.navText}>Tasks</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setMenuVisible(true)}>
          <Text style={styles.navIcon}>⚙️</Text>
          <Text style={styles.navText}>More</Text>
        </TouchableOpacity>
      </View>

      {/* 1. FILTER MODAL (Enhanced) */}
      <Modal visible={filterVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.bottomSheet}>
            <Text style={styles.modalTitle}>Advanced Filter</Text>
            <TouchableOpacity style={styles.menuRow} onPress={() => sortProducts('low')}><Text>💰 Price: Low to High</Text></TouchableOpacity>
            <TouchableOpacity style={styles.menuRow} onPress={() => sortProducts('high')}><Text>💰 Price: High to Low</Text></TouchableOpacity>
            <TouchableOpacity style={styles.menuRow} onPress={() => sortProducts('name')}><Text>🔤 Sort by Name (A-Z)</Text></TouchableOpacity>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setFilterVisible(false)}><Text style={{color:'#fff'}}>Apply</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 2. PLUS (+) MODAL (Natural Actions) */}
      <Modal visible={actionVisible} animationType="fade" transparent={true}>
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setActionVisible(false)}>
          <View style={styles.actionPopup}>
            <Text style={styles.modalTitle}>Quick Actions</Text>
            <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert("Camera", "Open Camera to search?")}>
              <Text>📸 Search by Image</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuRow} onPress={() => router.push("/cart" as any)}>
              <Text>🛒 View Cart</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuRow} onPress={() => Alert.alert("Promo", "No coupons available")}>
              <Text>🎟️ Use Promo Code</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* 3. MORE MENU MODAL (Interactive) */}
      <Modal visible={menuVisible} animationType="fade" transparent={true}>
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setMenuVisible(false)}>
          <View style={styles.menuGrid}>
            <TouchableOpacity style={styles.gridItem} onPress={() => Alert.alert("Wishlist", "Item added to favorites!")}>
              <Text style={{fontSize: 24}}>❤️</Text><Text>Wishlist</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.gridItem} onPress={() => Alert.alert("Tracking", "Order is in transit")}>
              <Text style={{fontSize: 24}}>📍</Text><Text>Track</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.gridItem} onPress={() => router.push("/profile" as any)}>
              <Text style={{fontSize: 24}}>👤</Text><Text>Account</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.gridItem} onPress={() => Alert.alert("Help", "Contacting support...")}>
              <Text style={{fontSize: 24}}>🎧</Text><Text>Support</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ea2b7d" },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerContainer: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 10 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logo: { fontSize: 28, fontWeight: '900', color: '#000' },
  iconGroup: { flexDirection: 'row' },
  badge: { position: 'absolute', right: -6, top: -6, backgroundColor: 'white', borderRadius: 10, width: 18, height: 18, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: 'red', fontSize: 10, fontWeight: 'bold' },
  searchBar: { backgroundColor: '#d2afaf', padding: 14, borderRadius: 12, marginTop: 18, fontSize: 16 },
  catWrapper: { marginVertical: 10 },
  catScrollContent: { paddingHorizontal: 20 },
  catBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: '#fff', marginRight: 10 },
  catBtnActive: { backgroundColor: '#000' },
  catText: { color: '#888', fontWeight: '600' },
  catTextActive: { color: '#fff' },
  listContainer: { paddingHorizontal: 10, paddingBottom: 100 },
  productCard: { flex: 1, margin: 8, backgroundColor: '#fff', borderRadius: 15, overflow: 'hidden', elevation: 3 },
  productImg: { width: '100%', height: 160 },
  productInfo: { padding: 10 },
  productName: { fontWeight: '600', fontSize: 14 },
  productPrice: { color: '#e02758', fontWeight: 'bold', marginTop: 4 },
  
  // NAV BAR
  bottomNav: { position: 'absolute', bottom: 0, width: '100%', height: 75, backgroundColor: '#000', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopLeftRadius: 25, borderTopRightRadius: 25, zIndex: 1000 },
  navItem: { alignItems: 'center' },
  navIcon: { fontSize: 20 },
  navText: { color: '#fff', fontSize: 10, marginTop: 2 },
  fab: { backgroundColor: '#0e5ad4', width: 60, height: 60, borderRadius: 30, marginBottom: 40, justifyContent: 'center', alignItems: 'center', elevation: 10, borderWidth: 4, borderColor: '#ea2b7d' },
  
  // MODALS
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  bottomSheet: { backgroundColor: '#fff', width: '100%', position: 'absolute', bottom: 0, padding: 25, borderTopLeftRadius: 25, borderTopRightRadius: 25 },
  actionPopup: { backgroundColor: '#fff', width: '80%', padding: 20, borderRadius: 20 },
  menuGrid: { backgroundColor: '#fff', width: '90%', padding: 20, borderRadius: 25, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridItem: { width: '45%', backgroundColor: '#f9f9f9', padding: 20, borderRadius: 15, alignItems: 'center', marginVertical: 8 },
  menuRow: { paddingVertical: 15, borderBottomWidth: 0.5, borderColor: '#eee' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  closeBtn: { backgroundColor: '#0e5ad4', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 15 }
});