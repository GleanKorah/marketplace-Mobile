import React, {
  useState
} from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert
} from 'react-native';

import {
  useRoute,
  useNavigation
} from '@react-navigation/native';

import api from '../services/api';

const EditProductScreen = () => {

  const route:any = useRoute();
  const navigation:any = useNavigation();

  const { product } = route.params;

  const [name, setName] =
    useState(product.name);

  const [size, setSize] =
    useState(product.size);

  const [price, setPrice] =
    useState(String(product.price));

  const [stock, setStock] =
    useState(String(product.stock));

  const [description, setDescription] =
    useState(product.description);

  const saveProduct = async () => {

    try {

      await api.put(
        `/products/${product.id}`,
        {
          name,
          size,
          price,
          stock,
          description
        }
      );

      Alert.alert(
        'Berhasil',
        'Produk berhasil diperbarui'
      );

      navigation.goBack();

    } catch (error) {

      console.log(error);

      Alert.alert(
        'Error',
        'Gagal memperbarui produk'
      );
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{
        padding:16
      }}
    >

      <Text>Nama Produk</Text>

      <TextInput
        value={name}
        onChangeText={setName}
        style={{
          borderWidth:1,
          borderColor:'#ddd',
          padding:10,
          marginBottom:15,
          borderRadius:8
        }}
      />

      <Text>Ukuran</Text>

      <TextInput
        value={size}
        onChangeText={setSize}
        style={{
          borderWidth:1,
          borderColor:'#ddd',
          padding:10,
          marginBottom:15,
          borderRadius:8
        }}
      />

      <Text>Harga</Text>

      <TextInput
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
        style={{
          borderWidth:1,
          borderColor:'#ddd',
          padding:10,
          marginBottom:15,
          borderRadius:8
        }}
      />

      <Text>Stok</Text>

      <TextInput
        value={stock}
        onChangeText={setStock}
        keyboardType="numeric"
        style={{
          borderWidth:1,
          borderColor:'#ddd',
          padding:10,
          marginBottom:15,
          borderRadius:8
        }}
      />

      <Text>Deskripsi</Text>

      <TextInput
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        style={{
          borderWidth:1,
          borderColor:'#ddd',
          padding:10,
          marginBottom:20,
          borderRadius:8,
          height:120
        }}
      />

      <TouchableOpacity
        onPress={saveProduct}
        style={{
          backgroundColor:'#10b981',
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
          Simpan Perubahan
        </Text>
      </TouchableOpacity>

    </ScrollView>
  );
};

export default EditProductScreen;