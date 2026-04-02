import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, StyleSheet, Image, SafeAreaView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

export default function Profile() {
  const [orders, setOrders] = useState([]);
  const [favs, setFavs] = useState([]);

  useFocusEffect(useCallback(() => {
    AsyncStorage.getItem("orders").then(res => setOrders(JSON.parse(res || "[]")));
    AsyncStorage.getItem("favorites").then(res => setFavs(JSON.parse(res || "[]")));
  }, []));

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
      <ScrollView style={{padding: 20}}>
        <View style={styles.header}>
          <View style={styles.avatar}><Text style={{color:'#fff', fontSize: 24}}>👤</Text></View>
          <Text style={styles.name}>Guest User</Text>
        </View>

        <Text style={styles.title}>My Favorites ❤️</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {favs.map((f: any) => (
            <View key={f._id} style={{marginRight: 15, width: 100}}>
              <Image source={{ uri: f.image }} style={styles.favImg} />
              <Text numberOfLines={1}>{f.name}</Text>
            </View>
          ))}
        </ScrollView>

        <Text style={[styles.title, {marginTop: 30}]}>Order History</Text>
        {orders.map((o: any) => (
          <View key={o.id} style={styles.orderCard}>
            <Text>Order #{o.id}</Text>
            <Text style={{fontWeight: 'bold'}}>₹{o.total}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginVertical: 30 },
  avatar: { width: 70, height: 70, backgroundColor: '#000', borderRadius: 35, justifyContent: 'center', alignItems: 'center' },
  name: { fontSize: 20, fontWeight: 'bold', marginTop: 10 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  favImg: { width: 100, height: 100, borderRadius: 12, marginBottom: 5 },
  orderCard: { padding: 15, borderBottomWidth: 1, borderColor: '#eee', flexDirection: 'row', justifyContent: 'space-between' }
});