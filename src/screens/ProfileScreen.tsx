import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import api from '../services/api';
import { User } from '../types';
import { useContext } from 'react';
import { AuthContext } from '../../App';
import * as ImagePicker from 'expo-image-picker';

interface ProfileScreenProps {
  navigation: any;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const [user, setUser] = useState<User | null>(null);
  const [address, setAddress] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sellerLoading, setSellerLoading] = useState(false);
  const [bankName,setBankName] = useState('');
  const [bankAccount,setBankAccount] = useState('');
  const [bankOwner,setBankOwner] = useState('');
  const [avatar,setAvatar] = useState('');


  const pickImage = async () => {

  const result =
    await ImagePicker.launchImageLibraryAsync({
      mediaTypes:
      ImagePicker.MediaTypeOptions.Images,
      quality:1
    });

  if (!result.canceled) {

    setAvatar(
      result.assets[0].uri
    );
  }
};

  useFocusEffect(
  React.useCallback(() => {
    loadUser();
  }, [])
);

  const { signOut } = useContext(AuthContext);

  const loadUser = async () => {
  try {

    const response =
      await api.get('/profile');

    const userData =
      response.data;

    console.log(
      'PROFILE USER',
      userData
    );

    setUser(userData);

    if (
  userData.latitude &&
  userData.longitude
) {
  loadAddress(
    Number(userData.latitude),
    Number(userData.longitude)
  );
}

    await AsyncStorage.setItem(
      'user',
      JSON.stringify(userData)
    );

    setName(userData.name || '');
    setPhone(userData.phone || '');
    setBankName(userData.bank_name || '');
    setBankAccount(userData.bank_account || '');
    setBankOwner(userData.bank_owner || '');

  } catch (error) {
    console.log(error);
  }
};

const loadAddress = async (
  latitude: number,
  longitude: number
) => {
  try {

    const result =
      await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

    if (result.length > 0) {

      const place =
        result[0];

      setAddress(
        `${place.street || ''} ${
          place.district || ''
        } ${
          place.city || ''
        }`
      );

    }

  } catch (error) {
    console.log(error);
  }
};

  // Fungsi helper untuk format lokasi dengan aman
  const formatLocation = (latitude: any, longitude: any) => {
    if (!latitude || !longitude) return null;
    
    // Konversi ke number jika string
    const lat = typeof latitude === 'string' ? parseFloat(latitude) : latitude;
    const lng = typeof longitude === 'string' ? parseFloat(longitude) : longitude;
    
    // Cek apakah valid number
    if (isNaN(lat) || isNaN(lng)) return null;
    
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  };
// update profil
  const updateProfile = async () => {
    if (!name || !phone) {
      Alert.alert('Error', 'Nama dan nomor telepon harus diisi');
      return;
    }

    setLoading(true);
    try {
      const response = await api.put(
  '/profile',
  {
    name,
    phone,

    bank_name:
      bankName,

    bank_account:
      bankAccount,

    bank_owner:
      bankOwner
  }
);
console.log('UPDATE PROFILE RESPONSE');
console.log(response.data);

      const updatedUser = response.data;
      if (avatar) {

  const formData =
    new FormData();

  formData.append(
    'avatar',
    {
      uri: avatar,
      type: 'image/jpeg',
      name: 'avatar.jpg',
    } as any
  );

  await api.post(
    '/profile/avatar',
    formData,
    {
      headers: {
        'Content-Type':
          'multipart/form-data',
      },
    }
  );
}
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setEditing(false);
      Alert.alert('Sukses', 'Profil berhasil diupdate');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Gagal update profil');
    } finally {
      setLoading(false);
    }
  };

  const updateLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Error', 'Izin lokasi diperlukan');
      return;
    }

    setLoading(true);
    try {
      const location = await Location.getCurrentPositionAsync({});
      const response = await api.put('/profile', {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      const updatedUser = response.data;
      setUser(updatedUser);
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      Alert.alert('Sukses', 'Lokasi berhasil diupdate');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Gagal update lokasi');
    } finally {
      setLoading(false);
    }
  };

  const becomeSeller = async () => {
  Alert.alert(
    'Menjadi Penjual',
    'Apakah Anda ingin mengaktifkan akun penjual?',
    [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Ya',
        onPress: async () => {
          try {
            setSellerLoading(true);

            const response = await api.post('/become-seller');

            const updatedUser = response.data.user;

            setUser(updatedUser);

            await AsyncStorage.setItem(
              'user',
              JSON.stringify(updatedUser)
            );

            Alert.alert(
              'Berhasil',
              'Akun Anda sekarang menjadi penjual'
            );
          } catch (error: any) {
            Alert.alert(
              'Error',
              error.response?.data?.message ||
                'Gagal mengaktifkan akun penjual'
            );
          } finally {
            setSellerLoading(false);
          }
        },
      },
    ]
  );
};

  const logout = async () => {
    Alert.alert(
      'Logout',
      'Apakah Anda yakin ingin logout?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          onPress: async () => {
            try {
              // optional: hit API logout
              await api.post('/logout');
            } catch (error) {
              console.log('Logout API gagal, lanjut hapus local');
            } finally {
              // 🔥 ini yang penting
              await AsyncStorage.removeItem('token');
              await AsyncStorage.removeItem('user');

              // 🔥 trigger pindah ke AuthStack
              signOut();
            }
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  // Mendapatkan lokasi yang sudah diformat
  const locationText = formatLocation(user.latitude, user.longitude);

  console.log(
  'PROFILE LOCATION',
  user.latitude,
  user.longitude
);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.header}>
      
          {
            avatar || user.avatar ? (

              <Image
                source={{
                  uri:
                    avatar ||
                    user.avatar
                }}
                style={styles.avatar}
              />

            ) : (

              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {user.name?.charAt(0)}
                </Text>
              </View>

            )
          }
       
        <Text style={styles.userName}>{user.name || 'Pengguna'}</Text>

      </View>

      <View style={styles.content}>
        {/* Edit Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informasi Pribadi</Text>
          
          {editing ? (
            <>
            <TouchableOpacity
  onPress={pickImage}
  style={{
    alignItems:'center',
    marginBottom:20,
  }}
>

  <Text
    style={{
      color:'#3B82F6',
      fontWeight:'bold',
      marginBottom:10,
    }}
  >
    Ganti Foto Profil
  </Text>

</TouchableOpacity>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nama Lengkap</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Nama lengkap"
                />
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nomor Telepon</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Nomor telepon"
                  keyboardType="phone-pad"
                />
              </View>
              <TextInput
  placeholder="Nama Bank"
  value={bankName}
  onChangeText={setBankName}
/>

<TextInput
  placeholder="Nomor Rekening"
  value={bankAccount}
  onChangeText={setBankAccount}
/>

<TextInput
  placeholder="Atas Nama"
  value={bankOwner}
  onChangeText={setBankOwner}
/>
              
              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={updateProfile}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>Simpan</Text>
                  )}
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={() => {
                    setEditing(false);
                    setName(user.name || '');
                    setPhone(user.phone || '');
                  }}
                >
                  <Text style={styles.cancelButtonText}>Batal</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Email</Text>
                <Text style={styles.infoValue}>{user.email || '-'}</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Nomor Telepon</Text>
                <Text style={styles.infoValue}>{user.phone || '-'}</Text>
              </View>
              
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Role</Text>
                <Text style={styles.infoValue}>
                  {user.role === 'pembeli' ? 'Pembeli' : user.role === 'penjual' ? 'Penjual' : user.role || '-'}
                </Text>
              </View>
              
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Lokasi</Text>
                <Text style={styles.infoValue}>
                 <Text style={styles.infoValue}>
  {address || locationText}
</Text>
                </Text>
              </View>
              
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => setEditing(true)}
              >
                <Text style={styles.editButtonText}>Edit Profil</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Location Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pengaturan Lokasi</Text>
          <Text style={styles.locationHint}>
            Lokasi digunakan untuk menampilkan penjual terdekat
          </Text>
          <TouchableOpacity
  style={styles.locationButton}
  onPress={() =>
  navigation.navigate(
    'MapPicker',
    {
      latitude:
        user.latitude,

      longitude:
        user.longitude,
    }
  )
}
>
  <Text
    style={styles.locationButtonText}
  >
    📍 Pilih Lokasi di Peta
  </Text>
</TouchableOpacity>
        </View>

        {user.is_seller && (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>
      Menu Penjual
    </Text>

    <TouchableOpacity
      style={styles.sellerButton}
      onPress={() => navigation.navigate('SellerProducts')}
    >
      <Text style={styles.sellerButtonText}>
        Produk Saya
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={[styles.sellerButton, { marginTop: 10 }]}
      onPress={() => navigation.navigate('AddProduct')}
    >
      <Text style={styles.sellerButtonText}>
        Tambah Produk
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={[styles.sellerButton, { marginTop: 10 }]}
      onPress={() => navigation.navigate('SellerOrders')}
    >
      <Text style={styles.sellerButtonText}>
        Pesanan Masuk
      </Text>
    </TouchableOpacity>
  </View>
)}

{!user.is_seller && (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>
      Fitur Penjual
    </Text>

    <Text
      style={{
        color: '#6B7280',
        marginBottom: 12,
      }}
    >
      Aktifkan akun penjual untuk mulai menjual ikan.
    </Text>

    <TouchableOpacity
      style={styles.sellerButton}
      onPress={() =>
        navigation.navigate('BecomeSeller')
      }
    >
      <Text style={styles.sellerButtonText}>
        Menjadi Penjual
      </Text>
    </TouchableOpacity>
  </View>
)}


        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.footer} />
      </View>
    </ScrollView>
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
  header: {
    backgroundColor: '#3B82F6',
    paddingVertical: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  avatar: {
  width: 100,
  height: 100,
  borderRadius: 50,
  backgroundColor: '#FFFFFF',
  justifyContent: 'center',
  alignItems: 'center',
  marginBottom: 12,
},
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userEmail: {
    fontSize: 14,
    color: '#DBEAFE',
    marginTop: 4,
  },
  content: {
    padding: 16,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    flex: 1,
    flexWrap: 'wrap',
    textAlign: 'left',
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#3B82F6',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    color: '#4B5563',
    fontSize: 14,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  locationHint: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 12,
  },
  locationButton: {
    backgroundColor: '#EFF6FF',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  locationButtonText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  logoutButtonText: {
    color: '#DC2626',
    fontSize: 16,
    fontWeight: '600',
  },
  sellerButton: {
  backgroundColor: '#10B981',
  paddingVertical: 14,
  borderRadius: 12,
  alignItems: 'center',
},

sellerButtonText: {
  color: '#FFFFFF',
  fontSize: 16,
  fontWeight: '600',
},
  footer: {
    height: 20,
  },
});

export default ProfileScreen;