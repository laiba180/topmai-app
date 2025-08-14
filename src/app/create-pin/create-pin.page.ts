import { Component, OnInit } from '@angular/core';
import { UtilService } from '../services/util.service';
import { WalletService } from './../services/wallet.service';
import { ModalController, AlertController } from '@ionic/angular';
import { Location } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'app-create-pin',
	templateUrl: './create-pin.page.html',
	styleUrls: ['./create-pin.page.scss'],
})
export class CreatePinPage implements OnInit {

	pin: any = '';
	pinR: any = '';
	pinSv: any = '';
	showQuestion = false;
	questions: any = []; 
	questionsA = [];
	id: any;
	question1: any = '';
	question2: any = '';
	question3: any = '';
	answer1: any = '';
	answer2: any = '';
	answer3: any = '';

	questionsR: any = [
		{ id: '', answer: '', error: false },
		{ id: '', answer: '', error: false },
		{ id: '', answer: '', error: false }
	];

	constructor(
		private util: UtilService,
		private wallet: WalletService,
		private modalController: ModalController,
		private alertController: AlertController,
		private location: Location,
		private translate: TranslateService
	) { }

	ngOnInit() {
		this.id = localStorage.getItem('uid');
		this.getQuestion();
	}

	async getQuestion() {
		await this.wallet.getQuestions().subscribe((res: any) => {
			console.log(res);
			if (res.length) {
				console.log("si entro");
				if (res.length > 0 && res.length < 2) {
					this.questionsR[0].id = res[0].Id;
				}
				if (res.length > 1 && res.length < 3) {
					this.questionsR[0].id = res[0].Id;
					this.questionsR[1].id = res[1].Id;
				}
				if (res.length > 3) {
					this.questionsR[0].id = res[0].Id;
					this.questionsR[1].id = res[1].Id;
					this.questionsR[2].id = res[2].Id;
				}
				this.questions = res;
				this.questionsA = res;
			}
		}, error => {
			this.util.presentToast(error?.error?.error);
		});
	}

	addC(value) {
		if (this.pin.length < 6) {
			this.pin = this.pin + value;
		}
	}

	deleteC() {
		if (this.pin.length > 0) {
			this.pin = this.pin.substring(0, this.pin.length - 1);
		}
	}

	addCR(value) {
		if (this.pinR.length < 6) {
			this.pinR = this.pinR + value;
			if (this.pinR.length == 6) {
				if (this.pin === this.pinR) {
					this.showQuestion = true;
				} else {
					this.translate.get('PIN_ERROR').subscribe((translatedText: string) => {
						this.util.presentToast(translatedText); // Usar el texto traducido
					  });
					this.pin = '';
					this.pinR = '';
				}
			}
		}
	}

	deleteCR() {
		if (this.pinR.length > 0) {
			this.pinR = this.pinR.substring(0, this.pinR.length - 1);
		}
	}

	selectQuestion() {
		this.questionsA = this.questions.filter(question => {
			const questionR = this.questionsR.filter(ques => ques.answer == '');
			for (const q of questionR) {
				if (q.id === question.Id) { return question; }
			}
		});
	}


	async createQuestion() {
		const indexA = this.questionsR.findIndex((itemA) => itemA.answer === '');
		if (indexA != -1) {
			this.questions[indexA].error = true;
			this.translate.get('COMPLETA_RESPUESTAS').subscribe((translatedText: string) => {
				this.util.presentToast(translatedText); // Usar el texto traducido
			  });
			//this.util.presentToast('Completa todas las respuestas de seguridad');
		} else {
			this.translate.get('CREANDO_PIN').subscribe((translatedText: string) => {
				this.util.presentToast(translatedText); // Usar el texto traducido
			  });
			//this.util.loading18segundos('Creando pin...');
			let band = 0;
			for (let i = 0; i < this.questionsR.length; ++i) {
				if (this.questionsR[i].answer != '') {
					this.questionsR[i].error = false;
					const data = {
						answer: this.questionsR[i].answer,
						questionId: this.questionsR[i].id,
						profileId: this.id
					};
					console.log(data);
					await this.wallet.createQuestions(data).subscribe((res: any) => {
						if (res) {
							band++;
							if (band == this.questionsR.length) {
								this.createCode();
							}
						}
					}, error => {
						console.log(error);
						this.util.closeLoading();
						this.util.presentToast(error?.error?.error);
					});
				}
			}
		}
	}

	async createCode() {
		const data = {
			userId: localStorage.getItem('uid'),
			pin: this.pinR
		};
		await this.wallet.createPin(data).subscribe((res: any) => {
			console.log(res);
			if (res) {
				this.util.closeLoading();
				this.presentAlertSell();
			}
		}, error => {
			this.util.closeLoading();
			this.util.presentToast(error?.error?.error);
		});
	}

	dismiss() {
		this.modalController.dismiss({
			dismissed: 0
		});
	}

	async presentAlertSell() {

		const translatedMessage = await this.translate.get('PIN_CREADO').toPromise();

		const alert = await this.alertController.create({
			cssClass: 'alert-adverS',
			mode: 'ios',
			message:  translatedMessage,
			buttons: [
				{
					text: 'OK',
					handler: () => {
						this.dismiss();
					}
				}
			]
		});

		await alert.present();

		const { role } = await alert.onDidDismiss();
	}

}
