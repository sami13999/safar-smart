import React from 'react';
import { StyleSheet, ImageBackground, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

interface ListingProps {
    title: string;
    rating: number;
    price: string;
    image: string;
    isSponsored?: boolean; // REVENUE MODEL
    onPress: () => void;
}

export function ListingCard({ title, rating, price, image, isSponsored, onPress }: ListingProps) {
    return (
        <TouchableOpacity onPress={onPress} style={styles.container}>
            <ImageBackground source={{ uri: image }} style={styles.image} imageStyle={{ borderRadius: 12 }}>
                <View style={styles.overlay}>
                    {isSponsored && (
                        <View style={styles.sponsoredBadge}>
                            <ThemedText style={styles.sponsoredText}>FEATURED</ThemedText>
                        </View>
                    )}
                    <View style={styles.infoContainer}>
                        <View>
                            <ThemedText type="defaultSemiBold" style={styles.title}>{title}</ThemedText>
                            <View style={styles.ratingRow}>
                                <Ionicons name="star" size={14} color="#FFD700" />
                                <ThemedText style={styles.ratingText}>{rating}</ThemedText>
                            </View>
                        </View>
                        <ThemedView style={styles.priceTag}>
                            <ThemedText style={{ fontWeight: 'bold' }}>{price}</ThemedText>
                        </ThemedView>
                    </View>
                </View>
            </ImageBackground>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: { height: 200, marginBottom: 20, borderRadius: 12, overflow: 'hidden' },
    image: { flex: 1, justifyContent: 'space-between' },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', padding: 12, justifyContent: 'space-between' },
    sponsoredBadge: {
        alignSelf: 'flex-start', backgroundColor: '#FFD700',
        paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4
    },
    sponsoredText: { fontSize: 10, fontWeight: 'bold', color: '#000' },
    infoContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
    title: { color: '#fff', fontSize: 18, textShadowColor: 'rgba(0,0,0,0.75)', textShadowRadius: 5 },
    ratingRow: { flexDirection: 'row', alignItems: 'center' },
    ratingText: { color: '#fff', marginLeft: 4, fontWeight: '600' },
    priceTag: { padding: 8, borderRadius: 8, paddingHorizontal: 12 },
});