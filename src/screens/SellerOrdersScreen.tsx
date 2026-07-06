import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';

import api from '../services/api';

const SellerOrdersScreen = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const response = await api.get('/seller-orders');

      console.log(
        'SELLER ORDERS DATA:',
        JSON.stringify(response.data, null, 2)
      );

      const data = response.data?.data || response.data || [];

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log('LOAD ORDERS ERROR:', error);

      Alert.alert(
        'Error',
        'Gagal memuat pesanan'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (
    id: number,
    status: string
  ) => {
    try {
      await api.put(
        `/seller-orders/${id}`,
        { status }
      );

      Alert.alert(
        'Berhasil',
        'Status diperbarui'
      );

      loadOrders();
    } 
   
    catch (error: any) {

  console.log(
    'UPDATE STATUS ERROR:',
    error?.response?.data
  );

  Alert.alert(
    'Error',
    JSON.stringify(
      error?.response?.data || error.message
    )
  );
}
  };

  const verifyPayment = async (
  id:number
) => {

  try {

    await api.put(
      `/seller-orders/${id}/verify-payment`
    );

    Alert.alert(
      'Berhasil',
      'Pembayaran telah diverifikasi'
    );

    loadOrders();

  } catch(error) {

    console.log(error);

    Alert.alert(
      'Error',
      'Gagal verifikasi pembayaran'
    );
  }
};

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FlatList
      style={{
        flex: 1,
        padding: 15,
      }}
      data={orders}
      keyExtractor={(item, index) =>
        String(item?.id ?? index)
      }
      ListEmptyComponent={
        <Text
          style={{
            textAlign: 'center',
            marginTop: 40,
          }}
        >
          Belum ada pesanan masuk
        </Text>
      }
      renderItem={({ item }) => (
        <View
          style={{
            backgroundColor: '#fff',
            padding: 15,
            borderRadius: 10,
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              fontWeight: 'bold',
              fontSize: 16,
            }}
          >
            {item?.product?.name || 'Produk'}
          </Text>

          <Text>
            Pembeli: {item?.buyer?.name || '-'}
          </Text>

          <Text>
            Jumlah: {item?.qty || 0}
          </Text>

          <Text>
            Total: Rp{' '}
            {Number(
              item?.total_price || 0
            ).toLocaleString('id-ID')}
          </Text>

          <Text>
            Status: {item?.status || '-'}
          </Text>

          <Text>
  Pembayaran:
  {' '}
  {item?.payment_method || '-'}
</Text>

<Text>
  Status Pembayaran:
  {' '}
  {item?.payment_status || '-'}
</Text>

{
  item?.payment_proof && (

    <View
      style={{
        marginTop:10
      }}
    >

      <Text
        style={{
          fontWeight:'bold',
          marginBottom:5
        }}
      >
        Bukti Transfer
      </Text>

      <Image
        source={{
          uri:
            `http://192.168.1.39:8000/storage/${item.payment_proof}`
        }}
        style={{
          width:'100%',
          height:200,
          borderRadius:10
        }}
        resizeMode="cover"
      />

    </View>

  )
}

          <View
            style={{
              flexDirection: 'row',
              marginTop: 10,
            }}
          >
            <TouchableOpacity
              onPress={() =>
                updateStatus(
                  item.id,
                  'diproses'
                )
              }
              style={{
                flex: 1,
                backgroundColor: '#f59e0b',
                padding: 10,
                borderRadius: 8,
                marginRight: 5,
              }}
            >
              <Text
                style={{
                  color: '#fff',
                  textAlign: 'center',
                }}
              >
                Proses
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                updateStatus(
                  item.id,
                  'dikirim'
                )
              }
              style={{
                flex: 1,
                backgroundColor: '#3b82f6',
                padding: 10,
                borderRadius: 8,
              }}
            >
              <Text
                style={{
                  color: '#fff',
                  textAlign: 'center',
                }}
              >
                Kirim
              </Text>
            </TouchableOpacity>
           
          </View>
          {
  item?.payment_status ===
    'menunggu_verifikasi' && (

    <TouchableOpacity
      onPress={() =>
        verifyPayment(item.id)
      }
      style={{
        marginTop:10,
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
        Verifikasi Pembayaran
      </Text>
    </TouchableOpacity>

  )
}
        </View>
      )}
    />
  );
};

export default SellerOrdersScreen;