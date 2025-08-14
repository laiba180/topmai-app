import { Component, OnInit, NgZone } from '@angular/core';
import { ChatService } from '../../../services/chat.service';
import { UtilService } from '../../../services/util.service';
import { ModalController } from '@ionic/angular';
import { Geolocation } from '@capacitor/geolocation';
import { TranslateService } from '@ngx-translate/core';

declare let google;

@Component({
	selector: 'app-maps-location',
	templateUrl: './maps-location.page.html',
	styleUrls: ['./maps-location.page.scss'],
})
export class MapsLocationPage implements OnInit {

	map: any;
	mark: any;
	myPosition: any = {
		address: '',
		lat: '19.349061',
		lng: '-99.103830',
	};
	myLatLng: any;
	lat: any;
	lng: any;
	watchId: any;
	marker: any;

	constructor(
		public ngZone: NgZone,
		private locationService: ChatService,
		private util: UtilService,
		public modalController: ModalController,
		private translate: TranslateService
	) { }


	ngOnInit() {
		this.loadMap(this.myPosition.lat, this.myPosition.lng);
		//this.getMyLocation();
	}

	loadMap(latitud, longitude) {
		let map;
		this.myLatLng = {
			lat: latitud,
			lng: longitude
		};
		const position = new google.maps.LatLng(this.myLatLng.lat, this.myLatLng.lng);

		const mapOptions = {
			center: position,
			zoom: 19
		};

		if (!this.map) {
			this.map = new google.maps.Map(document.getElementById('mapChat'), mapOptions);
		}
		else {
			this.map.setOptions(mapOptions);

		}

		google.maps.event.addListenerOnce(this.map, 'idle', () => {
			this.createMarker(position, this.map);
		});

		google.maps.event.addListener(this.map, 'resize', () => {
		});
	}

	createMarker(latlng, map) {
		this.marker = new google.maps.Marker({
			position: latlng,
			map,
			draggable: true,
		});

		google.maps.event.addListener(this.marker, 'click', () => {
		});
		const that = this;
		google.maps.event.addListener(this.marker, 'dragend', () => {
			const position = that.marker.getPosition();
			that.myPosition.lat = position.lat();
			that.myPosition.lng = position.lng();
			that.obtenerDireccion(position.lat(), position.lng());
		});
	}

	updateSearchResults() {
		const options = {
			//componentRestrictions: { country: ["mx"] }
		};
		const inputElement = document.getElementById('places1').getElementsByTagName('input')[0];
		const autocomplete = new google.maps.places.Autocomplete(inputElement, options);
		const that = this;
		google.maps.event.addListener(autocomplete, 'place_changed', () => {
			const place = autocomplete.getPlace();
			if (place.geometry) {
				that.myPosition.address = place.formatted_address;
				that.myPosition.lat = place.geometry.location.lat();
				that.myPosition.lng = place.geometry.location.lng();
				that.map.setCenter(place.geometry.location);
				that.marker.setPosition(place.geometry.location);
			}
		});
	};

	obtenerDireccion(lat, lng) {
		const latlng = new google.maps.LatLng(lat, lng);
		const geocoder = new google.maps.Geocoder();
		const that = this;
		geocoder.geocode({ latLng: latlng }, (results, status) => {
			if (status !== google.maps.GeocoderStatus.OK) {
				//alert(status);
			}
			if (status === google.maps.GeocoderStatus.OK) {
				console.log(results);
				that.myPosition.address = results[0].formatted_address;
			}
		});
	}

	async getMyLocation() {
		const hasPermission = await this.locationService.checkGPSPermission();
		if (hasPermission) {
			this.postGPSPermission(hasPermission);
			return;
		}

		const hasGrantedPermission = await this.locationService.requestGPSPermission();
		this.postGPSPermission(hasGrantedPermission);
	}

	async postGPSPermission(canUseGPS: boolean) {
		if (canUseGPS) { this.watchPosition(); }
		else {
			const gpsMessage = this.translate.instant('ACTIVE_EL_GPS_PARA_OBTENER_LA_LOCALIZACION');
			this.util.presentToast(gpsMessage);		}
	}

	async watchPosition() {
		try {
			this.watchId = Geolocation.watchPosition({}, (position, err) => {
				this.ngZone.run(() => {
					if (err) { console.log('err', err); return; }
					this.lat = position.coords.latitude;
					this.lng = position.coords.longitude;
					this.clearWatch();
					this.loadMap(this.lat, this.lng);
				});
			});
		}
		catch (err) { console.log('err', err); }
	}

	clearWatch() {
		if (this.watchId != null) {
			Geolocation.clearWatch({ id: this.watchId });
		}
	}

	dismiss() {
		this.modalController.dismiss();
	}

	setPosition() {
		this.modalController.dismiss(this.myPosition);
	}


}
