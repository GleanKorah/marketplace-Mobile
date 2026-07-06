import React, {
  useEffect,
  useState
} from 'react';

import {
  View,
  Text,
  FlatList,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Alert
} from 'react-native';

import api from '../services/api';
import {
  useNavigation
} from '@react-navigation/native';

const SellerProductsScreen = () => {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation<any>();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response =
        await api.get('/my-products');

      setProducts(
        response.data.data
      );
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id:number) => {

  Alert.alert(
    'Hapus Produk',
    'Yakin ingin menghapus produk ini?',
    [
      {
        text: 'Batal',
        style: 'cancel'
      },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {

          try {

            await api.delete(
              `/products/${id}`
            );

            Alert.alert(
              'Berhasil',
              'Produk berhasil dihapus'
            );

            loadProducts();

          } catch (error) {

            console.log(error);

            Alert.alert(
              'Error',
              'Gagal menghapus produk'
            );
          }
        }
      }
    ]
  );
};

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
      />
    );
  }

  return (
    <FlatList
      data={products}
      keyExtractor={(item:any) =>
        item.id.toString()
      }
      renderItem={({ item }:any) => (
        <View
          style={{
            backgroundColor:'#fff',
            margin:10,
            padding:10,
            borderRadius:10
          }}
        >
          <Image
            source={{
              uri:item.image
            }}
            style={{
              width:'100%',
              height:180,
              borderRadius:10
            }}
          />

          <Text
            style={{
              fontWeight:'bold',
              fontSize:18,
              marginTop:10
            }}
          >
            {item.name}
          </Text>

          <Text>
            Rp {item.price}
          </Text>

          <Text>
            Stok: {item.stock}
          </Text>

          <Text>
            {item.category.name}
          </Text>

            <View
  style={{
    flexDirection:'row',
    marginTop:15
  }}
>

  <TouchableOpacity
  onPress={() =>
    navigation.navigate(
      'EditProduct',
      {
        product: item
      }
    )
  }
    style={{
      flex:1,
      backgroundColor:'#f59e0b',
      padding:10,
      borderRadius:8,
      marginRight:5
    }}
  >
    <Text
      style={{
        color:'#fff',
        textAlign:'center',
        fontWeight:'bold'
      }}
    >
      Edit
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    onPress={() =>
      deleteProduct(item.id)
    }
    style={{
      flex:1,
      backgroundColor:'#ef4444',
      padding:10,
      borderRadius:8,
      marginLeft:5
    }}
  >
    <Text
      style={{
        color:'#fff',
        textAlign:'center',
        fontWeight:'bold'
      }}
    >
      Hapus
    </Text>
  </TouchableOpacity>

</View>
          
        </View>
      )}
    />
  );
};

export default SellerProductsScreen;