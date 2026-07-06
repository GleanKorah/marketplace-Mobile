import React, {
  useEffect,
  useState
} from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';

import api from '../services/api';

const CartScreen = () => {

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const loadCart = async () => {

    try {

      const response =
        await api.get('/cart');
        console.log(
  'CART DATA',
  JSON.stringify(
    response.data,
    null,
    2
  )
);

      setItems(response.data);

    } catch (error) {

      console.log(error);

      Alert.alert(
        'Error',
        'Gagal memuat keranjang'
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const deleteItem = async (
    id:number
  ) => {

    Alert.alert(
      'Hapus Item',
      'Yakin ingin menghapus item ini?',
      [
        {
          text:'Batal'
        },
        {
          text:'Hapus',
          onPress: async () => {

            try {

              await api.delete(
                `/cart/${id}`
              );

              loadCart();

            } catch (error) {

              Alert.alert(
                'Error',
                'Gagal menghapus item'
              );
            }
          }
        }
      ]
    );
  };

  const checkout = async () => {

  if (items.length === 0) {

    Alert.alert(
      'Info',
      'Keranjang masih kosong'
    );

    return;
  }

  try {

    for (const item of items) {

      await api.post(
        '/orders',
        {
          product_id:
            item.product.id,
          qty:
            item.quantity,
         payment_method:
            paymentMethod
        }
      );

      await api.delete(
        `/cart/${item.id}`
      );
    }

    Alert.alert(
      'Berhasil',
      'Checkout berhasil'
    );

    loadCart();

  } catch (error:any) {

    console.log(error);

    Alert.alert(
      'Error',
      'Checkout gagal'
    );
  }
};

  const total =
    items.reduce(
      (sum,item) =>
        sum +
        (
          item.product.price *
          item.quantity
        ),
      0
    );

  if (loading) {
    return (
      <View
        style={{
          flex:1,
          justifyContent:'center',
          alignItems:'center'
        }}
      >
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View
      style={{
        flex:1,
        padding:15
      }}
    >

      <FlatList
        data={items}
        keyExtractor={(item) =>
          item.id.toString()
        }
        renderItem={({ item }) => (

          <View
            style={{
              backgroundColor:'#fff',
              padding:15,
              borderRadius:10,
              marginBottom:10
            }}
          >

            <Text
              style={{
                fontSize:16,
                fontWeight:'bold'
              }}
            >
              {item.product.name}
            </Text>

            <Text>
              Rp {Number(
                item.product.price
              ).toLocaleString('id-ID')}
            </Text>

            <Text>
              Jumlah :
              {' '}
              {item.quantity}
            </Text>

            <TouchableOpacity
              onPress={() =>
                deleteItem(item.id)
              }
              style={{
                marginTop:10,
                backgroundColor:'#ef4444',
                padding:10,
                borderRadius:8
              }}
            >
              <Text
                style={{
                  color:'#fff',
                  textAlign:'center'
                }}
              >
                Hapus
              </Text>
            </TouchableOpacity>

          </View>

        )}
      />

      <View
        style={{
          padding:15,
          backgroundColor:'#fff',
          borderRadius:10
        }}
      ><Text
  style={{
    fontWeight:'bold',
    marginBottom:10
  }}
>
  Metode Pembayaran
</Text>

<TouchableOpacity
  onPress={() =>
    setPaymentMethod('COD')
  }
>
  <Text
    style={{
      marginBottom:5
    }}
  >
    {paymentMethod === 'COD'
      ? '◉ COD'
      : '○ COD'}
  </Text>
</TouchableOpacity>

<TouchableOpacity
  onPress={() =>
    setPaymentMethod('TRANSFER')
  }
>
  <Text>
    {paymentMethod === 'TRANSFER'
      ? '◉ TRANSFER'
      : '○ TRANSFER'}
  </Text>
</TouchableOpacity>
{
  paymentMethod === 'TRANSFER' &&
  items.length > 0 && (

    <View
      style={{
        marginTop:10,
        padding:10,
        backgroundColor:'#f3f4f6',
        borderRadius:8
      }}
    >

      <Text
        style={{
          fontWeight:'bold',
          marginBottom:8
        }}
      >
        Transfer ke:
      </Text>

      <Text>
        Bank :
        {' '}
        {
          items[0]?.product?.seller
            ?.bank_name ||
          '-'
        }
      </Text>

      <Text>
        No Rek :
        {' '}
        {
          items[0]?.product?.seller
            ?.bank_account ||
          '-'
        }
      </Text>

      <Text>
        Atas Nama :
        {' '}
        {
          items[0]?.product?.seller
            ?.bank_owner ||
          '-'
        }
      </Text>

    </View>

)
}
        <Text
          style={{
            fontSize:18,
            fontWeight:'bold'
          }}
        >
          Total :
          {' '}
          Rp {total.toLocaleString('id-ID')}
        </Text>

        <TouchableOpacity
         onPress={checkout}
  style={{
    marginTop:15,
    backgroundColor:'#3B82F6',
    padding:15,
    borderRadius:10
  }}
        >
          <Text
            style={{
              color:'#fff',
              textAlign:'center',
              fontWeight:'bold'
            }}
          >
            Checkout
          </Text>
        </TouchableOpacity>

      </View>

    </View>
  );
};

export default CartScreen;