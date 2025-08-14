import { Component, OnInit } from '@angular/core';
import { AlertController, ModalController, NavParams } from '@ionic/angular';
import { UtilService } from '../../../services/util.service';
import { ApiService } from '../../../services/api.service';

import { WalletService } from '../../../services/wallet.service';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
declare var ConektaCheckoutComponents: any; // Declarar la variable global ConektaCheckoutComponents
declare var Conekta: any;

@Component({
    selector: 'app-recharge-dialog',
    templateUrl: './recharge-dialog.page.html',
    styleUrls: ['./recharge-dialog.page.scss'],
})
export class RechargeDialogPage implements OnInit {
    mostrarOxxoCard: boolean = false; // Bandera para mostrar o esconder el ion-card

    metodos: any;
    montoderecarga = '';
    numerotarjeta = 0;
    mes = 0;
    ano = 0;

    balance = 0;
    loading = true;
    data = 0;
    dataAccount: any;
    mostrar = true;
    id: any;
    datos: any;
    bug: boolean;
    email: any;
    walletid: any;
    modo: any;
    cantidad: any;
    selectedSegment: string = 'tarjeta'; // Por defecto 'tarjeta'
    card: any = {
        name: '',
        number: '',
        expiration: '',
        cvv: ''
    };
    oxxoPayInfo : any = {
        referencia: '',
        fechaExpiracion: '',
        cobro: '',
        oxxoLogoUrl:''
    };
    public uploadUserForm: UntypedFormGroup;
    formErrors = {
        amount: ''
    };
    private conektaLoaded: boolean = false;

    constructor(
        public modalController: ModalController,
        private util: UtilService,
        private api: ApiService,
        private wallet: WalletService,
        private builder: UntypedFormBuilder,
        private alertController: AlertController,
        private nav: NavParams
    ) {

        this.data = this.nav.get('data');
        this.walletid = this.extractFirstDigits(this.data);
        this.id = this.nav.get('id');
        this.modo = this.nav.get('paymentMethod');
        this.cantidad = this.nav.get('amount');

        console.log("dataaaaaaaa");
        console.log(this.id);

        console.log(this.data);

        console.log(this.walletid);
        console.log("dataaaaaaaa");

        this.uploadUserForm = this.builder.group({
            idWallet: [this.id.WalletId],
            idTypeOrigenRechargue: [1],
            amount: [this.cantidad, [Validators.required]],
            name: this.id.Name,
            phone: this.id.Phone,
            email: [null], // inicializar como null o dejarlo vacío

        });

        this.uploadUserForm.valueChanges.subscribe(data => this.onValueChanged(data));
        this.onValueChanged();
    }

    async ngOnInit() {
        this.bug = true;
        const data = { id: this.id.ProfileId }
        this.getUserEmail(data);
        this.loadConektaScript().then(() => {
            this.conektaLoaded = true;
            Conekta.setPublicKey('key_SYkDUe5t9iq5hmRrr3SBu2w');
          }).catch(err => console.error('Error loading Conekta script:', err));

        //this.getAccount();
    }
    private loadConektaScript(): Promise<void> {
        return new Promise((resolve, reject) => {
          if (document.getElementById('conekta-script')) {
            resolve(); // Script ya cargado
            return;
          }
          
          const script = document.createElement('script');
          script.src = 'https://cdn.conekta.io/js/latest/conekta.js';
          script.id = 'conekta-script';
          script.onload = () => {
            if (typeof Conekta !== 'undefined') {
              resolve();
            } else {
              reject('Conekta no está definida');
            }
          };
          script.onerror = () => reject('Error cargando el script de Conekta');
          script.async = true;
          document.body.appendChild(script);
        });
      }
    extractFirstDigits(id) {
        let segments = id.split('-');
        return segments.map(segment => segment[0]).join('');
    }
    async getAccount() {
        await this.wallet.getActualBankAccount().subscribe((res: any) => {
            this.dataAccount = res.result;
        }, error => {
        });
    }
    async getUserEmail(data) {
        await this.api.getUser(data).subscribe((res: any) => {
            this.uploadUserForm.patchValue({
                email: res.Mail // actualizar el valor del campo de correo electrónico en el formulario
            });
        }, error => {
            // manejar errores aquí
        });
    }
    async getCheckoutId(data: any) {
        await this.wallet.createOrder(data).subscribe((res: any) => {
            console.log("Response received from createOrder:");
            console.log(res);

            if (res && res.checkout && res.checkout.id) {
                console.log("Checkout ID:", res.checkout.id);

                const options = {
                    backgroundMode: 'lightMode', // lightMode o darkMode
                    colorPrimary: '#081133', // botones y bordes
                    colorText: '#585987', // títulos
                    colorLabel: '#585987', // input labels
                    inputType: 'minimalMode', // minimalMode o flatMode
                };

                const config = {
                    locale: 'es',
                    publicKey: 'key_SYkDUe5t9iq5hmRrr3SBu2w',
                    targetIFrame: '#example',
                    checkoutRequestId: res.checkout.id,
                };

                const callbacks = {
                    onGetInfoSuccess: (loadingTime: any) => {
                        console.log('Loading time en milisegundos', loadingTime.initLoadTime);
                    },
                    onFinalizePayment: (order: any) => {
                        console.log('Payment finalized:', order);
                        const datos = {
                            IdWallet: data.idWallet,
                            Amount: data.amount,
                            PaymentReference: order.charge.orderId,
                            IdTypeOrigenRechargue:1
                        };

                        if (this.bug) {
                            this.wallet.setMovement(datos).subscribe((res: any) => {
                                console.log('Movement set response:', res);
                                this.bug = false;
                                this.util.closeLoading();
                                this.dismiss();
                            }, error => {
                                console.log('Error setting movement:', error);
                                this.util.closeLoading();
                                this.presentAlert(error?.error?.error);
                            });
                        }
                    },
                    onErrorPayment: (error: any) => {
                        console.log(error);
                    },
                };

                try {
                    console.log("Initializing ConektaCheckoutComponents with config:", config);
                    setTimeout(() => {
                        const iframeElement = document.querySelector('#example');
                        if (iframeElement) {
                            (window as any).ConektaCheckoutComponents.Integration({
                                config,
                                callbacks,
                                options
                            });
                        } else {
                            console.error("El contenedor #example no está disponible");
                        }
                    }, 2000);
                } catch (error) {
                    console.log("Error initializing ConektaCheckoutComponents:", error);
                }
            } else {
                console.log("Invalid response structure:", res);
            }
        }, error => {
            console.log('Error in createOrder:', error);
        });
    }


    async sendMovement() {
        if (this.uploadUserForm.valid) {
            this.mostrar = false;
            const data = this.uploadUserForm.value;
            this.datos = data;
            console.log(data);
            this.util.loading2segundos('Enviando solicitud...');

            
            const datos = {
                IdWallet: data.idWallet,
                Amount: data.amount,
                PaymentReference: "",
                IdTypeOrigenRechargue:2
            };
            this.wallet.setMovement(datos).subscribe((res: any) => {
                console.log('Movement set response:', res);
                this.bug = false;
                this.util.closeLoading();
                this.dismiss();
            }, error => {
                console.log('Error setting movement:', error);
                this.util.closeLoading();
                this.presentAlert(error?.error?.error);
            });
            
        } else {
            this.util.presentToast('Ingresa el monto a recargar');
            this.validateAllFormFields(this.uploadUserForm);
        }
    }

    async presentAlert(error) {
        const alert = await this.alertController.create({
            cssClass: 'alert-adver',
            mode: 'ios',
            message:  error,
            buttons: ['OK'],
        });

        await alert.present();

        const { role } = await alert.onDidDismiss();
    }

    dismiss() {
        this.modalController.dismiss({
            dismissed: 0
        });
    }


    uno() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '1';
        } else {
            this.montoderecarga = this.montoderecarga + '1';
        }
    }

    dos() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '2';
        } else {
            this.montoderecarga = this.montoderecarga + '2';
        }
    }

    tres() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '3';
        } else {
            this.montoderecarga = this.montoderecarga + '3';
        }
    }

    cuatro() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '4';
        } else {
            this.montoderecarga = this.montoderecarga + '4';
        }
    }

    cinco() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '5';
        } else {
            this.montoderecarga = this.montoderecarga + '5';
        }
    }

    seis() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '6';
        } else {
            this.montoderecarga = this.montoderecarga + '6';
        }
    }

    siete() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '7';
        } else {
            this.montoderecarga = this.montoderecarga + '7';
        }
    }

    ocho() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '8';
        } else {
            this.montoderecarga = this.montoderecarga + '8';
        }
    }

    nueve() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '9';
        } else {
            this.montoderecarga = this.montoderecarga + '9';
        }
    }

    cero() {
        if (this.montoderecarga == null) {
            this.montoderecarga = '0';
        } else {
            this.montoderecarga = this.montoderecarga + '0';
        }
    }

    punto() {
        if (this.montoderecarga == null || this.montoderecarga == '' || this.montoderecarga == undefined) {
        } else {
            this.montoderecarga = this.montoderecarga + '.';
        }
    }

    borrar() {
        this.montoderecarga = this.montoderecarga.slice(0, -1);
    }

    onValueChanged(data?: any) {
        if (!this.uploadUserForm) {
            return;
        }
        const form = this.uploadUserForm;

        for (const field in this.formErrors) {
            const control = form.get(field);
            this.formErrors[field] = '';
            if (control && control.dirty && !control.valid) {
                for (const key in control.errors) {
                    this.formErrors[field] += true;
                    console.log(key);
                }
            }
        }
    }

    validateAllFormFields(formGroup: UntypedFormGroup) {
        Object.keys(formGroup.controls).forEach(field => {
            const control = formGroup.get(field);
            if (control instanceof UntypedFormControl) {
                control.markAsDirty({ onlySelf: true });
                this.onValueChanged();
            } else if (control instanceof UntypedFormGroup) {
                this.validateAllFormFields(control);
            }
        });
    }
    onSegmentChange(event: any) {
        this.selectedSegment = event.detail.value;
    }
    pay() {
        if (this.selectedSegment === 'tarjeta') {
            const cardDetails = {
                card: {
                    number: this.card.number,
                    name: this.card.name,
                    exp_year: this.card.expiration.split('/')[1],
                    exp_month: this.card.expiration.split('/')[0],
                    cvc: this.card.cvv
                }
            };
            const id = localStorage.getItem('uid');
            console.log(cardDetails);
            //this.createOrder({ amount: this.cantidad,token:cardDetails,method: 'tarjeta', id:id });
            Conekta.Token.create(cardDetails, this.successTokenHandler.bind(this), this.errorTokenHandler.bind(this));
                    } else if (this.selectedSegment === 'efectivo') {
            const id = localStorage.getItem('uid');

            this.createOrder({ amount: this.cantidad,token:"",method: 'efectivo', id:id });
        }
    }

    successTokenHandler(token) {
        const id = localStorage.getItem('uid');

        const paymentData = {
            amount: this.cantidad,
            token: token.id,
            method: 'tarjeta',
            id:id
        };
        this.createOrder(paymentData);
    }

    errorTokenHandler(error) {
        console.error('Error al generar el token:', error);
        // Manejar errores
    }

    createOrder(paymentData) {
        this.wallet.createOrder(paymentData).subscribe((response: any) => {
            // Manejar la respuesta del backend

            console.log('Orden creada:', response);
            const data = this.uploadUserForm.value;

            const datos = {
                IdWallet: data.idWallet,
                Amount: data.amount,
                PaymentReference: response.id,
                IdTypeOrigenRechargue: paymentData.method === 'tarjeta' ? 1 : 3
            };
            
            this.wallet.setMovement(datos).subscribe((res: any) => {
                console.log('Movement set response:', res);
                this.bug = false;
                this.util.closeLoading();
                if(paymentData.method === 'tarjeta'){
                    this.dismiss();

                }else{
                    this.oxxoPayInfo.referencia=response.charges.data[0].payment_method.reference;
                    this.oxxoPayInfo.fechaExpiracion=response.charges.data[0].payment_method.expires_at;
                    this.oxxoPayInfo.cobro=response.charges.data[0].order_id;
                    this.oxxoPayInfo.oxxoLogoUrl=response.charges.data[0].payment_method.barcode_url;

                    this.mostrarOxxoCard=true;
                    console.log(this.mostrarOxxoCard);
                    console.log(this.oxxoPayInfo);

                    

                }

            }, error => {
                console.log('Error setting movement:', error);
                this.util.closeLoading();
                this.presentAlert(error?.error?.error);
            });
        }, error => {
            // Manejar errores
            this.presentAlert((error?.error?.data.details)[0].message);

            console.error('Error al crear la orden:', error);
        });
    }
    copiarReferencia() {
        navigator.clipboard.writeText(this.oxxoPayInfo.referencia).then(() => {
          alert('Número de referencia copiado al portapapeles');
        }, (err) => {
          console.error('Could not copy text: ', err);
        });
      }
      formatExpiration(event: any): void {
        let value: string = event.detail.value;
      
        // Elimina caracteres no válidos (solo números y '/')
        value = value.replace(/[^0-9/]/g, "");
      
        // Inserta "/" automáticamente después de los dos primeros dígitos si no está presente
        if (value.length > 2 && !value.includes("/")) {
          value = value.slice(0, 2) + "/" + value.slice(2);
        }
      
        // Divide el valor en mes y año
        const [month, year] = value.split("/");
      
        // Validar el mes (01-12)
        if (month) {
          if (+month > 12) {
            value = "12" + (year ? "/" + year : ""); // Corrige a 12 si excede el rango
          } else if (month.length === 1 && +month === 0) {
            value = ""; // Evita que 0 sea un mes válido
          }
        }
      
        // Validar el año (AA)
        if (year) {
          const currentYear = new Date().getFullYear() % 100; // Obtiene los dos últimos dígitos del año actual
          if (+year < currentYear) {
            // Si el año es menor al actual, lo ajusta solo cuando el usuario termine de escribir
            if (value.length === 5) {
              value = month + "/" + currentYear.toString(); // Corrige solo cuando el valor tiene 5 caracteres
            }
          }
        }
      
        // Limitar la longitud máxima del campo a 5 caracteres
        if (value.length > 5) {
          value = value.slice(0, 5);
        }
      
        // Actualizar el modelo
        this.card.expiration = value;
      }
      
      
      

}
