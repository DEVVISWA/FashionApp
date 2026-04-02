import React, { useState, useEffect } from "react";
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Alert, SafeAreaView, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await axios.get(`http://10.133.225.21:5000/products/${id}`);
        setProduct(res.data);
        const favs = JSON.parse(await AsyncStorage.getItem("favorites") || "[]");
        setIsFav(favs.some((p: any) => p._id === id));
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    loadProduct();
  }, [id]);

  const toggleFav = async () => {
    let favs = JSON.parse(await AsyncStorage.getItem("favorites") || "[]");
    if (isFav) {
      favs = favs.filter((p: any) => p._id !== id);
      setIsFav(false);
    } else {
      favs.push(product);
      setIsFav(true);
    }
    await AsyncStorage.setItem("favorites", JSON.stringify(favs));
  };

  const addToCart = async () => {
    if (!selectedSize) return Alert.alert("Wait", "Please select a size!");
    const cart = JSON.parse(await AsyncStorage.getItem("cart") || "[]");
    const idx = cart.findIndex((p: any) => p._id === id && p.selectedSize === selectedSize);
    if (idx > -1) cart[idx].qty += qty;
    else cart.push({ ...product, qty, selectedSize });
    await AsyncStorage.setItem("cart", JSON.stringify(cart));
    Alert.alert("Success", "Added to your basket!");
  };

  if (loading) return <ActivityIndicator style={{flex:1}} size="large" />;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: product.image }} style={styles.img} />
        <View style={styles.content}>
          <View style={styles.row}>
            <Text style={styles.name}>{product.name}</Text>
            <TouchableOpacity onPress={toggleFav}><Text style={{fontSize: 30}}>{isFav ? "❤️" : "🤍"}</Text></TouchableOpacity>
          </View>
          <Text style={styles.price}>₹{product.price}</Text>

          {/* SIZE SELECTOR */}
          <Text style={styles.label}>Select Size</Text>
          <View style={styles.sizeRow}>
            {["S", "M", "L", "XL"].map(s => (
              <TouchableOpacity key={s} onPress={() => setSelectedSize(s)} style={[styles.sizeBtn, selectedSize === s && styles.activeBtn]}>
                <Text style={{color: selectedSize === s ? "#fff" : "#000", fontWeight: 'bold'}}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* QUANTITY SELECTOR */}
          <Text style={styles.label}>Quantity</Text>
          <View style={styles.qtyRow}>
            <TouchableOpacity onPress={() => setQty(Math.max(1, qty-1))} style={styles.qBtn}><Text style={styles.qText}>−</Text></TouchableOpacity>
            <Text style={styles.qNum}>{qty}</Text>
            <TouchableOpacity onPress={() => setQty(qty+1)} style={styles.qBtn}><Text style={styles.qText}>+</Text></TouchableOpacity>
          </View>

          <TouchableOpacity onPress={addToCart} style={styles.mainBtn}><Text style={styles.mainBtnText}>ADD TO CART</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  img: { width: "100%", height: 450 },
  content: { padding: 20, marginTop: -20, backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 24, fontWeight: 'bold', flex: 1 },
  price: { fontSize: 22, color: 'green', fontWeight: 'bold', marginVertical: 10 },
  label: { fontSize: 16, fontWeight: '600', marginTop: 20 },
  sizeRow: { flexDirection: 'row', marginTop: 10 },
  sizeBtn: { width: 50, height: 50, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  activeBtn: { backgroundColor: '#000', borderColor: '#000' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, marginBottom: 30 },
  qBtn: { width: 40, height: 40, backgroundColor: '#f0f0f0', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  qText: { fontSize: 20, fontWeight: 'bold' },
  qNum: { marginHorizontal: 20, fontSize: 18, fontWeight: 'bold' },
  mainBtn: { backgroundColor: '#000', padding: 20, borderRadius: 15, alignItems: 'center' },
  mainBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});