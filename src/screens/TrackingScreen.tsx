import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import api from '../services/api';
import { Order } from '../types';

interface TrackingScreenProps {
  route: any;
  navigation: any;
}

const TrackingScreen: React.FC<TrackingScreenProps> = ({ route, navigation }) => {
  const { order } = route.params;
  console.log(order);
  console.log(order.seller);

  const getStatusStep = (status: string) => {

    if (status === 'dibatalkan') {
        return -1;
    }

    const steps = [
        'menunggu',
        'diproses',
        'selesai'
    ];

    return steps.indexOf(status);
};

  const getStatusColor = (status: string, step: string) => {
    const currentStep = getStatusStep(status);
    const stepIndex = getStatusStep(step);
    return currentStep >= stepIndex ? '#3B82F6' : '#E5E7EB';
  };

  const getStatusIcon = (step: string) => {
    switch (step) {
      case 'menunggu': return '📝';
      case 'diproses': return '⚙️';
      case 'selesai': return '✅';
      default: return '📍';
    }
  };

  const cancelOrder = async () => {
    Alert.alert(
      'Batalkan Pesanan',
      'Apakah Anda yakin ingin membatalkan pesanan ini?',
      [
        { text: 'Tidak', style: 'cancel' },
        {
          text: 'Ya',
          onPress: async () => {
            try {
              await api.post(`/orders/${order.id}/cancel`);
              Alert.alert('Sukses', 'Pesanan dibatalkan');
              navigation.goBack();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Gagal membatalkan');
            }
          }
        }
      ]
    );
  };

  const formatPrice = (price: number) => {
    return `Rp ${price.toLocaleString('id-ID')}`;
  };

  
  const isCancelled = order.status === 'dibatalkan';
  const steps = ['menunggu', 'diproses', 'selesai'];
  const stepLabels = ['Menunggu', 'Diproses', 'Selesai'];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Status Timeline */}
      <View style={styles.timelineCard}>
        <Text style={styles.sectionTitle}>Status Pesanan</Text>
        {
    isCancelled && (

        <View
            style={{
                backgroundColor:'#FEE2E2',
                padding:15,
                borderRadius:10,
                marginBottom:20,
            }}
        >

            <Text
                style={{
                    color:'#DC2626',
                    fontWeight:'bold',
                    fontSize:16,
                    textAlign:'center',
                }}
            >
                ❌ Pesanan Dibatalkan
            </Text>

            <Text
                style={{
                    color:'#991B1B',
                    textAlign:'center',
                    marginTop:6,
                }}
            >
                Pesanan telah dibatalkan oleh pembeli.
            </Text>

        </View>

    )
}
        {
!isCancelled && (

<View style={styles.timeline}>
          {steps.map((step, index) => (
            <View key={step} style={styles.timelineStep}>
              <View style={[styles.timelineIcon, { backgroundColor: getStatusColor(order.status, step) }]}>
                <Text style={styles.timelineIconText}>{getStatusIcon(step)}</Text>
              </View>
              <Text style={styles.timelineLabel}>{stepLabels[index]}</Text>
              {index < steps.length - 1 && (
                <View style={[styles.timelineLine, { backgroundColor: getStatusColor(order.status, steps[index + 1]) }]} />
              )}
            </View>
          ))}
        </View>
        )}
      </View>
        

      {/* Order Info */}
      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Detail Pesanan</Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>ID Pesanan</Text>
          <Text style={styles.infoValue}>#{order.id}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Produk</Text>
          <Text style={styles.infoValue}>{order.product.name}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Jumlah</Text>
          <Text style={styles.infoValue}>{order.qty} kg</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Total Harga</Text>
          <Text style={[styles.infoValue, styles.totalPrice]}>{formatPrice(order.total_price)}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Metode Pembayaran</Text>
          <Text style={styles.infoValue}>
            {order.payment_method === 'COD' ? 'Bayar di Tempat' : 'Transfer Bank'}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Penjual</Text>
          <Text style={styles.infoValue}>{order.seller.name}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Kontak Penjual</Text>
          <Text style={styles.infoValue}>{order.seller.phone}</Text>
        </View>
      </View>

      {/* Location Map */}
      <View style={styles.mapCard}>
        <Text style={styles.sectionTitle}>Lokasi Penjual</Text>
        <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: parseFloat(order.seller.latitude),
            longitude: parseFloat(order.seller.longitude),
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
        >
        
          <Marker
            coordinate={{
            latitude: parseFloat(order.seller.latitude),
            longitude: parseFloat(order.seller.longitude),
            }}
            title={order.seller.name}
            description={order.seller.phone}
          />
        </MapView>
    
        </View>
        <Text style={styles.mapAddress}>
          {order.seller.name} - {order.seller.phone}
        </Text>
      </View>

      {/* Cancel Button */}
      {order.status === 'menunggu' && (
        <TouchableOpacity style={styles.cancelButton} onPress={cancelOrder}>
          <Text style={styles.cancelButtonText}>Batalkan Pesanan</Text>
        </TouchableOpacity>
      )}

      <View style={styles.footer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  timelineCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
    padding: 20,
    borderRadius: 16,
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
  timeline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineStep: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  timelineIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  timelineIconText: {
    fontSize: 18,
  },
  timelineLabel: {
    fontSize: 10,
    color: '#6B7280',
  },
  timelineLine: {
    position: 'absolute',
    top: 20,
    left: '50%',
    right: '-50%',
    height: 2,
    zIndex: -1,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  totalPrice: {
    color: '#3B82F6',
    fontWeight: 'bold',
  },
  mapCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mapContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  map: {
    flex: 1,
  },
  mapAddress: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: '#EF4444',
    margin: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    height: 20,
  },
});

export default TrackingScreen;