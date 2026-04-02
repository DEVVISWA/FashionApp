import React, { useState, useCallback } from "react";
import { 
  View, Text, StyleSheet, ScrollView, Image, 
  TouchableOpacity, Alert, SafeAreaView, ActivityIndicator 
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

export default function Cart() {
  const router = useRouter();
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("");

  // Load cart data every time the user opens this screen
  useFocusEffect(
    useCallback(() => {
      const getCartData = async () => {
        try {
          const savedCart = await AsyncStorage.getItem("cart");
          setCart(savedCart ? JSON.parse(savedCart) : []);
        } catch (e) {
          console.error("Cart Load Error", e);
        } finally {
          setLoading(false);
        }
      };
      getCartData();
    }, [])
  );

  // --- CALCULATIONS ---
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const gst = subtotal * 0.18;
  const delivery = subtotal > 0 ? 50 : 0;
  const total = subtotal + gst + delivery;

  const handleCheckout = async () => {
    if (cart.length === 0) return Alert.alert("Empty", "Your cart is empty!");
    if (!paymentMethod) return Alert.alert("Payment", "Please select a payment method.");

    try {
      // 1. Create a new order object
      const newOrder = {
        id: Math.random().toString(36).substr(2, 9).toUpperCase(),
        total: total.toFixed(2),
        date: new Date().toLocaleDateString(),
        items: cart.length,
        status: "Confirmed"
      };

      // 2. Save to Order History (for Profile Screen)
      const existingOrders = JSON.parse(await AsyncStorage.getItem("orders") || "[]");
      existingOrders.unshift(newOrder); // Add new order to the top
      await AsyncStorage.setItem("orders", JSON.stringify(existingOrders));

      // 3. Clear the Cart
      await AsyncStorage.removeItem("cart");
      
      Alert.alert("Success 🎉", "Order placed successfully!", [
        { text: "Continue Shopping", onPress: () => router.push("/") }
      ]);
    } catch (e) {
      Alert.alert("Error", "Could not process order.");
    }
  };

  const removeItem = async (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
    await AsyncStorage.setItem("cart", JSON.stringify(newCart));
  };

  if (loading) return <View style={styles.center}><ActivityIndicator color="#000" /></View>;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20 }}>
        <Text style={styles.headerTitle}>My Basket</Text>

        {cart.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={{ fontSize: 40 }}>🛍️</Text>
            <Text style={styles.emptyText}>Your cart is empty</Text>
            <TouchableOpacity style={styles.shopBtn} onPress={() => router.push("/")}>
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Shop Now</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* --- ITEM LIST --- */}
            {cart.map((item, index) => (
              <View key={index} style={styles.itemCard}>
                <Image source={{ uri: item.image }} style={styles.itemImg} />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.itemSub}>Size: {item.selectedSize} | Qty: {item.qty}</Text>
                  <Text style={styles.itemPrice}>₹{item.price * item.qty}</Text>
                </View>
                <TouchableOpacity onPress={() => removeItem(index)} style={styles.removeBtn}>
                  <Text style={{ color: 'red', fontWeight: 'bold' }}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}

            {/* --- PAYMENT METHOD --- */}
            <Text style={styles.sectionTitle}>Payment Method</Text>
            {["UPI / Google Pay", "Debit/Credit Card", "Cash on Delivery"].map((m) => (
              <TouchableOpacity 
                key={m} 
                onPress={() => setPaymentMethod(m)}
                style={[styles.payOption, paymentMethod === m && styles.payOptionActive]}
              >
                <Text style={{ color: paymentMethod === m ? '#000' : '#888', fontWeight: '600' }}>{m}</Text>
                {paymentMethod === m && <Text>✅</Text>}
              </TouchableOpacity>
            ))}

            {/* --- ORDER SUMMARY --- */}
            <View style={styles.summaryCard}>
              <View style={styles.sumRow}><Text>Subtotal</Text><Text>₹{subtotal}</Text></View>
              <View style={styles.sumRow}><Text>Tax (GST 18%)</Text><Text>₹{gst.toFixed(0)}</Text></View>
              <View style={styles.sumRow}><Text>Delivery</Text><Text style={{ color: 'green' }}>₹{delivery}</Text></View>
              <View style={[styles.sumRow, { marginTop: 10, borderTopWidth: 1, paddingTop: 10 }]}>
                <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Total</Text>
                <Text style={{ fontWeight: 'bold', fontSize: 18 }}>₹{total.toFixed(2)}</Text>
              </View>
              
              <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
                <Text style={styles.checkoutText}>PLACE ORDER</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 28, fontWeight: '900', marginTop: 20, marginBottom: 20 },
  
  itemCard: { flexDirection: 'row', backgroundColor: '#f9f9f9', padding: 12, borderRadius: 15, marginBottom: 12, alignItems: 'center' },
  itemImg: { width: 70, height: 70, borderRadius: 10 },
  itemInfo: { flex: 1, marginLeft: 15 },
  itemName: { fontWeight: 'bold', fontSize: 16 },
  itemSub: { color: '#888', fontSize: 12, marginVertical: 4 },
  itemPrice: { fontWeight: 'bold', color: '#28a745' },
  removeBtn: { padding: 10 },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 20, marginBottom: 15 },
  payOption: { flexDirection: 'row', justifyContent: 'space-between', padding: 18, borderWidth: 1, borderColor: '#eee', borderRadius: 15, marginBottom: 10 },
  payOptionActive: { borderColor: '#000', backgroundColor: '#f0f0f0' },

  summaryCard: { marginTop: 20, padding: 20, backgroundColor: '#fff', borderRadius: 20, borderWidth: 1, borderColor: '#eee', marginBottom: 50 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  checkoutBtn: { backgroundColor: '#000', padding: 20, borderRadius: 15, marginTop: 20, alignItems: 'center' },
  checkoutText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { fontSize: 18, color: '#888', marginVertical: 20 },
  shopBtn: { backgroundColor: '#000', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 10 }
});