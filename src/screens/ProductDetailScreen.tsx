import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  StyleSheet,
  Dimensions,
  Platform,
  Linking,
} from "react-native";
import { Product } from "../types";
import api from "../services/api";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";

const { width } = Dimensions.get("window");

interface ProductDetailScreenProps {
  route: any;
  navigation: any;
}

const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  route,
  navigation,
}) => {
  // Cek apakah product ada
  if (!route || !route.params || !route.params.product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Data produk tidak ditemukan</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }
  const { product } = route.params;

  console.log("SELLER DATA");
  console.log(product.seller);

  const contactSeller = () => {
    const phone = product.seller?.phone?.replace(/^0/, "62");

    if (!phone) {
      Alert.alert("Info", "Nomor WhatsApp penjual belum tersedia");
      return;
    }

    Linking.openURL(`https://wa.me/${phone}`);
  };
  const [quantity, setQuantity] = useState("1");
  const [showOrderModal, setShowOrderModal] = useState(false);
  const paymentMethod = "COD";
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState("");

  const totalPrice = product.price * (parseInt(quantity) || 0);

  const loadAddress = async () => {
    try {
      if (!product.seller?.latitude || !product.seller?.longitude) {
        return;
      }

      const result = await Location.reverseGeocodeAsync({
        latitude: Number(product.seller.latitude),
        longitude: Number(product.seller.longitude),
      });

      if (result.length > 0) {
        const place = result[0];

        setAddress(`${place.district || ""} ${place.city || ""}`);
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    loadAddress();
  }, []);

  // Fungsi helper untuk format lokasi dengan aman
  const formatLocation = (latitude: any, longitude: any) => {
    if (!latitude || !longitude) return null;

    // Konversi ke number jika string
    const lat = typeof latitude === "string" ? parseFloat(latitude) : latitude;
    const lng =
      typeof longitude === "string" ? parseFloat(longitude) : longitude;

    // Cek apakah valid number
    if (isNaN(lat) || isNaN(lng)) return null;

    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  };

  // Fungsi helper untuk format harga dengan aman
  const formatPrice = (price: number) => {
    if (!price && price !== 0) return "Rp 0";
    return `Rp ${price.toLocaleString("id-ID")}`;
  };

  const addToCart = async () => {
    try {
      await api.post("/cart", {
        product_id: product.id,
        quantity: parseInt(quantity),
      });

      Alert.alert("Berhasil", "Produk ditambahkan ke keranjang", [
        {
          text: "Lanjut Belanja",
        },
        {
          text: "Lihat Keranjang",
          onPress: () =>
            navigation.navigate("Main", {
              screen: "Cart",
            }),
        },
      ]);
    } catch (error: any) {
      console.log(error);

      Alert.alert("Error", "Gagal menambahkan ke keranjang");
    }
  };

  const handleOrder = async () => {
    const qty = parseInt(quantity);
    if (qty < 1) {
      Alert.alert("Error", "Jumlah minimal 1 kg");
      return;
    }
    if (qty > product.stock) {
      Alert.alert("Error", `Stok hanya ${product.stock} kg`);
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/orders", {
        product_id: product.id,
        qty: qty,
        payment_method: paymentMethod,
      });

      // Tutup modal terlebih dahulu
      setShowOrderModal(false);

      // Tampilkan alert sukses
      Alert.alert(
        "Sukses",
        "Pesanan berhasil dibuat",
        [
          {
            text: "Lihat Pesanan",
            onPress: () => {
              // Navigasi ke tab Orders
              navigation.navigate("Main", { screen: "Orders" });
            },
          },
          {
            text: "Tetap di Sini",
            style: "cancel",
          },
        ],
        { cancelable: false },
      );
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Gagal membuat pesanan",
      );
    } finally {
      setLoading(false);
    }
  };

  const increaseQty = () => {
    const current = parseInt(quantity);
    if (current < product.stock) {
      setQuantity((current + 1).toString());
    } else {
      Alert.alert("Info", `Stok maksimal ${product.stock} kg`);
    }
  };

  const decreaseQty = () => {
    const current = parseInt(quantity);
    if (current > 1) {
      setQuantity((current - 1).toString());
    }
  };

  // Mendapatkan lokasi yang sudah diformat
  const locationText = formatLocation(
    product.seller?.latitude,
    product.seller?.longitude,
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Image
        source={{ uri: product.image }}
        style={styles.productImage}
        resizeMode="cover"
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.productName}>{product.name || "Produk"}</Text>
            <Text style={styles.productSize}>{product.size || "-"}</Text>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>
              {product.category?.name || "Produk"}
            </Text>
          </View>
        </View>

        <Text style={styles.productPrice}>
          {formatPrice(product.price)}
          <Text style={styles.perKg}>/kg</Text>
        </Text>

        <View style={styles.stockContainer}>
          <Text style={styles.stockLabel}>Stok tersedia</Text>
          <Text style={styles.stockValue}>{product.stock || 0} kg</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Deskripsi</Text>
          <Text style={styles.description}>
            {product.description || "Tidak ada deskripsi"}
          </Text>
        </View>

        {/* Informasi Penjual */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informasi Penjual</Text>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>
              {product.seller?.name || "Penjual"}
            </Text>
            <Text style={styles.locationText}>
              📍 Lokasi: {address || locationText || "Tidak tersedia"}
            </Text>

            {product.seller?.latitude && product.seller?.longitude && (
              <MapView
                style={styles.sellerMap}
                initialRegion={{
                  latitude: Number(product.seller.latitude),
                  longitude: Number(product.seller.longitude),
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: Number(product.seller.latitude),
                    longitude: Number(product.seller.longitude),
                  }}
                  title="Lokasi Penjual"
                />
              </MapView>
            )}
          </View>
        </View>

        <View>

          {/* Tombol Hubungi Penjual */}

          <View
            style={{
              flexDirection: "row",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <TouchableOpacity
              onPress={contactSeller}
              style={{
                flex: 1,
                backgroundColor: "#25D366",
                borderRadius: 12,
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "600",
                }}
              >
                Hubungi
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={addToCart}
              style={{
                flex: 1,
                backgroundColor: "#10B981",
                borderRadius: 12,
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "600",
                }}
              >
                Keranjang
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.orderButton}
            onPress={() => setShowOrderModal(true)}
          >
            <Text style={styles.orderButtonText}>Pesan Sekarang</Text>
          </TouchableOpacity>
        </View>
      </View>
      {/* Order Modal */}
      <Modal visible={showOrderModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pesan Produk</Text>
              <TouchableOpacity onPress={() => setShowOrderModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalProduct}>
              <Text style={styles.modalProductName}>
                {product.name || "Produk"}
              </Text>
              <Text style={styles.modalProductSize}>{product.size || "-"}</Text>
              <Text style={styles.modalProductPrice}>
                {formatPrice(product.price)}/kg
              </Text>
            </View>

            <View style={styles.quantitySection}>
              <Text style={styles.quantityLabel}>Jumlah (kg)</Text>
              <View style={styles.quantityControl}>
                <TouchableOpacity
                  style={styles.qtyButton}
                  onPress={decreaseQty}
                >
                  <Text style={styles.qtyButtonText}>-</Text>
                </TouchableOpacity>
                <TextInput
                  style={styles.qtyInput}
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="numeric"
                  textAlign="center"
                />
                <TouchableOpacity
                  style={styles.qtyButton}
                  onPress={increaseQty}
                >
                  <Text style={styles.qtyButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.paymentSection}>
  <Text style={styles.paymentLabel}>Metode Pembayaran</Text>

  <View style={styles.paymentOptions}>
    <View
      style={[
        styles.paymentOption,
        styles.paymentOptionActive,
      ]}
    >
      <Text
        style={[
          styles.paymentOptionText,
          styles.paymentOptionTextActive,
        ]}
      >
        Cash On Delivery (COD)
      </Text>
    </View>
  </View>
</View>
  
            <View style={styles.totalSection}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalPrice}>{formatPrice(totalPrice)}</Text>
            </View>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleOrder}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmButtonText}>Konfirmasi Pesanan</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    padding: 20,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: "#3B82F6",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  productImage: {
    width: width,
    height: width * 0.8,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
  },
  productName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
  },
  productSize: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  categoryBadge: {
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 12,
    color: "#059669",
  },
  productPrice: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3B82F6",
    marginBottom: 12,
  },
  perKg: {
    fontSize: 14,
    fontWeight: "normal",
  },
  stockContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  stockLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  stockValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#10B981",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 22,
  },
  sellerInfo: {
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
  },
  sellerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  sellerPhone: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  locationText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 8,
  },
  orderButton: {
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  orderButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1F2937",
  },
  modalClose: {
    fontSize: 20,
    color: "#6B7280",
  },
  modalProduct: {
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 16,
    marginBottom: 16,
  },
  modalProductName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  modalProductSize: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  modalProductPrice: {
    fontSize: 14,
    color: "#3B82F6",
    marginTop: 4,
  },
  quantitySection: {
    marginBottom: 20,
  },
  quantityLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 10,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyButton: {
    width: 44,
    height: 44,
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  qtyButtonText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#3B82F6",
  },
  qtyInput: {
    width: 80,
    height: 44,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    marginHorizontal: 12,
    fontSize: 16,
  },
  paymentSection: {
    marginBottom: 20,
  },
  paymentLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 10,
  },
  paymentOptions: {
    flexDirection: "row",
    gap: 12,
  },
  paymentOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  paymentOptionActive: {
    backgroundColor: "#3B82F6",
  },
  paymentOptionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#4B5563",
  },
  paymentOptionTextActive: {
    color: "#FFFFFF",
  },
  totalSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3B82F6",
  },
  confirmButton: {
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  sellerMap: {
    height: 200,
    marginTop: 12,
    borderRadius: 12,
  },
});

export default ProductDetailScreen;
