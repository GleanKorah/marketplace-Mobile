import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Alert
} from 'react-native';
import api from '../services/api';
import { Order } from '../types';
import * as ImagePicker from 'expo-image-picker';

interface OrderScreenProps {
  navigation: any;
}

const OrderScreen: React.FC<OrderScreenProps> = ({ navigation }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async () => {
  try {

    const response = await api.get('/orders');

    console.log(
      'ORDER RESPONSE',
      JSON.stringify(response.data, null, 2)
    );

    setOrders(response.data.data);

  } catch (error) {

    console.error(error);

  } finally {

    setLoading(false);
    setRefreshing(false);

  }
}, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const uploadProof = async (
  orderId:number
) => {

  try {

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes:
          ImagePicker.MediaTypeOptions.Images,
        quality:0.8
      });

    if (
      result.canceled
    ) {
      return;
    }

    const image =
      result.assets[0];

    const formData =
      new FormData();

    formData.append(
      'payment_proof',
      {
        uri:image.uri,
        name:'proof.jpg',
        type:'image/jpeg'
      } as any
    );

    await api.post(
      `/orders/${orderId}/upload-proof`,
      formData,
      {
        headers:{
          'Content-Type':
            'multipart/form-data'
        }
      }
    );

    Alert.alert(
      'Berhasil',
      'Bukti transfer berhasil diupload'
    );

    fetchOrders();

  } catch(error) {

    console.log(error);

    Alert.alert(
      'Error',
      'Upload gagal'
    );
  }
};

const completeOrder = async (
  id:number
) => {

  try {

    await api.put(
      `/orders/${id}/complete`
    );

    Alert.alert(
      'Berhasil',
      'Pesanan selesai'
    );

    fetchOrders();

  } catch(error) {

    console.log(error);

    Alert.alert(
      'Error',
      'Gagal menyelesaikan pesanan'
    );
  }
};

const cancelOrder = async (id: number) => {
    Alert.alert(
        'Batalkan Pesanan',
        'Apakah Anda yakin ingin membatalkan pesanan ini?',
        [
            {
                text: 'Tidak',
                style: 'cancel',
            },
            {
                text: 'Ya',
                onPress: async () => {
                    try {

                        await api.post(
                            `/orders/${id}/cancel`
                        );

                        Alert.alert(
                            'Berhasil',
                            'Pesanan berhasil dibatalkan'
                        );

                        fetchOrders();

                    } catch (error) {

                        console.log(error);

                        Alert.alert(
                            'Error',
                            'Pesanan tidak dapat dibatalkan'
                        );

                    }
                },
            },
        ]
    );
};

  const formatPrice = (price: number | string) => {
  return `Rp ${Number(price).toLocaleString('id-ID')}`;
};

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'menunggu':
        return { bg: '#FEF3C7', text: '#D97706' };
      case 'diproses':
        return { bg: '#DBEAFE', text: '#2563EB' };
      case 'dikirim':
        return { bg: '#E0F2FE', text: '#0284C7' };
      case 'selesai':
        return { bg: '#D1FAE5', text: '#059669' };
      case 'dibatalkan':
        return { bg: '#FEE2E2', text: '#DC2626' };
      default:
        return { bg: '#F3F4F6', text: '#6B7280' };
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'menunggu': return 'Menunggu Konfirmasi';
      case 'diproses': return 'Sedang Diproses';
      case 'dikirim': return 'Sedang Dikirim';
      case 'selesai': return 'Selesai';
      case 'dibatalkan': return 'Dibatalkan';
      default: return status;
    }
  };

  const renderOrder = ({ item }: { item: Order }) => {

  const statusColor = getStatusColor(item.status);

  return (
    <TouchableOpacity
      style={styles.orderCard}
      onPress={() =>
        navigation.navigate(
          'Tracking',
          { order: item }
        )
      }
      activeOpacity={0.8}
    >

      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderId}>
            #INV-{item.id}
          </Text>

          <Text style={styles.orderDate}>
            {
              new Date(
                item.created_at
              ).toLocaleDateString(
                'id-ID',
                {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                }
              )
            }
          </Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                statusColor.bg,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color:
                  statusColor.text,
              },
            ]}
          >
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>

      <View style={styles.orderProduct}>
        <Image
          source={{
            uri:
              item.product.image,
          }}
          style={
            styles.productImage
          }
        />

        <View
          style={
            styles.productDetails
          }
        >
          <Text
            style={
              styles.productName
            }
          >
            {item.product.name}
          </Text>

          <Text
            style={
              styles.productQty
            }
          >
            {item.qty} kg
          </Text>

          <Text
            style={
              styles.productPrice
            }
          >
           {formatPrice(Number(item.product.price))}/kg
          </Text>
        </View>
      </View>

      <View
        style={{
          padding: 16,
          backgroundColor:
            '#F9FAFB',
          borderTopWidth: 1,
          borderTopColor:
            '#F3F4F6',
        }}
      >

        {
          item.payment_method ===
            'TRANSFER' &&
          item.payment_status ===
            'menunggu_transfer' && (

            <TouchableOpacity
              style={{
                backgroundColor:
                  '#10B981',
                paddingVertical: 12,
                borderRadius: 8,
                marginBottom: 12,
              }}
              onPress={() =>
  uploadProof(item.id)
}
            >
              <Text
                style={{
                  color:
                    '#FFFFFF',
                  textAlign:
                    'center',
                  fontWeight:
                    'bold',
                }}
              >
                Upload Bukti Transfer
              </Text>
            </TouchableOpacity>

          )
        }

        {
  item.status === 'menunggu' && (

    <TouchableOpacity
      onPress={() =>
        cancelOrder(item.id)
      }
      style={{
        marginBottom: 12,
        backgroundColor: '#EF4444',
        padding: 12,
        borderRadius: 8,
      }}
    >
      <Text
        style={{
          color: '#FFFFFF',
          textAlign: 'center',
          fontWeight: 'bold',
        }}
      >
        Batalkan Pesanan
      </Text>
    </TouchableOpacity>

  )
}

        <Text
          style={{
            fontSize: 12,
            color: '#6B7280',
          }}
        >
          Status Pembayaran
        </Text>

        <Text
          style={{
            fontSize: 14,
            fontWeight:
              'bold',
            marginBottom: 10,
          }}
        >
          {item.payment_status}
        </Text>

        <Text
          style={{
            fontSize: 12,
            color: '#6B7280',
          }}
        >
          Metode Pembayaran
        </Text>

        <Text
          style={{
            fontSize: 14,
            fontWeight:
              'bold',
            marginBottom: 10,
          }}
        >
          {
            item.payment_method ===
            'COD'
              ? 'Bayar di Tempat'
              : 'Transfer Bank'
          }
        </Text>

        <Text
  style={{
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
  }}
>
  Jarak
</Text>

<Text
  style={{
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  }}
>
  {Number(item.distance).toFixed(2)} km
</Text>

<Text
  style={{
    fontSize: 12,
    color: '#6B7280',
  }}
>
  Ongkir
</Text>

<Text
  style={{
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
  }}
>
  {formatPrice(item.shipping_cost)}
</Text>

        <Text
          style={{
            fontSize: 12,
            color: '#6B7280',
          }}
        >
          Total Pembayaran
        </Text>

        {
  item.status === 'dikirim' && (

    <TouchableOpacity
      onPress={() =>
        completeOrder(item.id)
      }
      style={{
        marginTop:15,
        backgroundColor:'#10B981',
        padding:12,
        borderRadius:8,
      }}
    >
      <Text
        style={{
          color:'#fff',
          textAlign:'center',
          fontWeight:'bold',
        }}
      >
        Pesanan Diterima
      </Text>
    </TouchableOpacity>

  )
}

        <Text
          style={{
            fontSize: 18,
            fontWeight:
              'bold',
            color: '#3B82F6',
          }}
        >
          {
            formatPrice(
              item.total_price
            )
          }
        </Text>

      </View>

    </TouchableOpacity>
  );
};

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderOrder}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#3B82F6']} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyText}>Belum ada pesanan</Text>
            <TouchableOpacity
              style={styles.shopButton}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.shopButtonText}>Belanja Sekarang</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  orderId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  orderDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  orderProduct: {
    flexDirection: 'row',
    padding: 16,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  productDetails: {
    flex: 1,
    marginLeft: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  productQty: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3B82F6',
    marginTop: 4,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  paymentMethod: {
    fontSize: 12,
    color: '#6B7280',
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginBottom: 20,
  },
  shopButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  shopButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default OrderScreen;