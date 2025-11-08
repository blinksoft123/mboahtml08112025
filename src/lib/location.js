/**
 * Location & Geolocation Service
 * Google Maps integration, distance calculation, and location features
 */

import { getSupabase } from '../config/supabase.js';

class LocationService {
    constructor() {
        this.supabase = null;
        this.googleMapsApiKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY || '';
        this.userLocation = null;
        this.geocoder = null;
        this.mapsLoaded = false;
    }

    init() {
        this.supabase = getSupabase();
    }

    /**
     * Initialize Google Maps API
     */
    async initGoogleMaps() {
        if (this.mapsLoaded) return true;

        try {
            if (!this.googleMapsApiKey) {
                console.warn('Google Maps API key not configured');
                return false;
            }

            // Load Google Maps script dynamically
            return new Promise((resolve) => {
                const script = document.createElement('script');
                script.src = `https://maps.googleapis.com/maps/api/js?key=${this.googleMapsApiKey}&libraries=places,geometry`;
                script.async = true;
                script.defer = true;
                script.onload = () => {
                    this.geocoder = new google.maps.Geocoder();
                    this.mapsLoaded = true;
                    resolve(true);
                };
                script.onerror = () => {
                    console.error('Failed to load Google Maps API');
                    resolve(false);
                };
                document.head.appendChild(script);
            });
        } catch (error) {
            console.error('Error initializing Google Maps:', error);
            return false;
        }
    }

    /**
     * Get user's current geolocation
     */
    async getUserLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    };
                    resolve(this.userLocation);
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                }
            );
        });
    }

    /**
     * Geocode address to coordinates
     */
    async geocodeAddress(address) {
        try {
            if (!this.mapsLoaded) {
                await this.initGoogleMaps();
            }

            return new Promise((resolve, reject) => {
                this.geocoder.geocode({ address }, (results, status) => {
                    if (status === 'OK' && results.length > 0) {
                        const location = results[0].geometry.location;
                        resolve({
                            lat: location.lat(),
                            lng: location.lng(),
                            formattedAddress: results[0].formatted_address,
                            placeId: results[0].place_id
                        });
                    } else {
                        reject(new Error(`Geocoding failed: ${status}`));
                    }
                });
            });
        } catch (error) {
            console.error('Geocoding error:', error);
            return { error: error.message };
        }
    }

    /**
     * Reverse geocode coordinates to address
     */
    async reverseGeocode(lat, lng) {
        try {
            if (!this.mapsLoaded) {
                await this.initGoogleMaps();
            }

            return new Promise((resolve, reject) => {
                this.geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                    if (status === 'OK' && results.length > 0) {
                        resolve({
                            address: results[0].formatted_address,
                            city: this.extractCity(results[0]),
                            placeId: results[0].place_id
                        });
                    } else {
                        reject(new Error(`Reverse geocoding failed: ${status}`));
                    }
                });
            });
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            return { error: error.message };
        }
    }

    /**
     * Calculate distance between two coordinates (in km)
     */
    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c * 10) / 10; // Round to 1 decimal
    }

    /**
     * Get ads near user with distance calculation
     */
    async getAdsNearby(radius = 50, limit = 20) {
        try {
            this.init();

            if (!this.userLocation) {
                throw new Error('User location not available');
            }

            // Get all ads with location
            const { data: ads } = await this.supabase
                .from('ads')
                .select('*, profiles(full_name)')
                .eq('status', 'active')
                .not('location_lat', 'is', null)
                .order('created_at', { ascending: false })
                .limit(limit * 2); // Fetch more to filter by distance

            if (!ads) return { success: true, ads: [] };

            // Calculate distances and filter
            const nearby = ads
                .map(ad => ({
                    ...ad,
                    distance: this.calculateDistance(
                        this.userLocation.lat,
                        this.userLocation.lng,
                        ad.location_lat,
                        ad.location_lng
                    )
                }))
                .filter(ad => ad.distance <= radius)
                .sort((a, b) => a.distance - b.distance)
                .slice(0, limit);

            return { success: true, ads: nearby };
        } catch (error) {
            console.error('Error getting nearby ads:', error);
            return { success: false, ads: [], error: error.message };
        }
    }

    /**
     * Search ads by city/region
     */
    async searchByLocation(city, radius = 50) {
        try {
            this.init();

            // Geocode the city
            const location = await this.geocodeAddress(city);
            if (location.error) throw location.error;

            // Get ads near the location
            const { data: ads } = await this.supabase
                .from('ads')
                .select('*, profiles(full_name)')
                .eq('status', 'active')
                .not('location_lat', 'is', null);

            const nearby = ads
                .map(ad => ({
                    ...ad,
                    distance: this.calculateDistance(
                        location.lat,
                        location.lng,
                        ad.location_lat,
                        ad.location_lng
                    )
                }))
                .filter(ad => ad.distance <= radius)
                .sort((a, b) => a.distance - b.distance);

            return { success: true, city: location.formattedAddress, ads: nearby };
        } catch (error) {
            console.error('Error searching by location:', error);
            return { success: false, ads: [], error: error.message };
        }
    }

    /**
     * Save ad location
     */
    async saveAdLocation(adId, address, lat, lng) {
        try {
            this.init();

            const { error } = await this.supabase
                .from('ads')
                .update({
                    location_address: address,
                    location_lat: lat,
                    location_lng: lng
                })
                .eq('id', adId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error saving ad location:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Extract city from geocoding result
     */
    extractCity(result) {
        const addressComponents = result.address_components;
        for (let component of addressComponents) {
            if (component.types.includes('locality')) {
                return component.long_name;
            }
        }
        return 'Unknown';
    }

    /**
     * Format distance for display
     */
    formatDistance(km) {
        if (km < 1) {
            return `${Math.round(km * 1000)}m`;
        }
        return `${km}km`;
    }

    /**
     * Get popular Cameroon cities for autocomplete
     */
    getPopularCities() {
        return [
            'Yaoundé',
            'Douala',
            'Bamenda',
            'Bafoussam',
            'Buea',
            'Limbe',
            'Koudous',
            'Garoua',
            'Maroua',
            'Bertoua',
            'Edéa',
            'Ebolowa'
        ];
    }

    /**
     * Create location autocomplete
     */
    async setupLocationAutocomplete(inputElement) {
        try {
            if (!this.mapsLoaded) {
                await this.initGoogleMaps();
            }

            const autocomplete = new google.maps.places.Autocomplete(inputElement, {
                types: ['geocode'],
                componentRestrictions: { country: 'cm' } // Restrict to Cameroon
            });

            autocomplete.addListener('place_changed', () => {
                const place = autocomplete.getPlace();
                if (place.geometry) {
                    return {
                        lat: place.geometry.location.lat(),
                        lng: place.geometry.location.lng(),
                        address: place.formatted_address
                    };
                }
            });

            return autocomplete;
        } catch (error) {
            console.error('Error setting up autocomplete:', error);
        }
    }

    /**
     * Create map instance
     */
    createMap(elementId, options = {}) {
        try {
            const defaultOptions = {
                zoom: 13,
                center: this.userLocation || { lat: 3.8480, lng: 11.5021 }, // Yaoundé center
                ...options
            };

            return new google.maps.Map(document.getElementById(elementId), defaultOptions);
        } catch (error) {
            console.error('Error creating map:', error);
            return null;
        }
    }

    /**
     * Add marker to map
     */
    addMarker(map, lat, lng, title = '', info = '') {
        try {
            const marker = new google.maps.Marker({
                position: { lat, lng },
                map: map,
                title: title
            });

            if (info) {
                const infoWindow = new google.maps.InfoWindow({
                    content: info
                });

                marker.addListener('click', () => {
                    infoWindow.open(map, marker);
                });
            }

            return marker;
        } catch (error) {
            console.error('Error adding marker:', error);
            return null;
        }
    }

    /**
     * Get coordinates from browser cache or device
     */
    async getOrRequestLocation() {
        try {
            if (this.userLocation) {
                return this.userLocation;
            }

            // Try to get from browser
            return await this.getUserLocation();
        } catch (error) {
            console.warn('Location unavailable:', error.message);
            return null;
        }
    }
}

// Singleton instance
const locationService = new LocationService();

export { locationService };
