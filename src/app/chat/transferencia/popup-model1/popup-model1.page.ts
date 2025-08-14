import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { ApiService } from "../../../services/api.service";
import { UtilService } from '../../../services/util.service';
import { WalletService } from '../../../services/wallet.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-popup-model1',
  templateUrl: './popup-model1.page.html',
  styleUrls: ['./popup-model1.page.scss'],
})
export class PopupModel1Page implements OnInit {
  respuestaPlaceholder: string = '';

  pin: string = '';
  showQuestion = true;
  pinConfirmed = false;
  questions: any = [];
  id: any;
  questionsR: any = [
    { id: '', answer: '', error: false },
    { id: '', answer: '', error: false },
    { id: '', answer: '', error: false }
  ];
  confirmPin: string = '';
  pinPhase: number = 1; // 1 para ingresar el PIN, 2 para confirmar el PIN

  constructor(
    private util: UtilService,
    private wallet: WalletService,
    private modalController: ModalController,
    private translate: TranslateService
  ) {
    
    this.translate.get('RESPUESTA').subscribe((translatedText: string) => {
      this.respuestaPlaceholder = translatedText;
    });

    // Escuchar cambios de idioma
    this.translate.onLangChange.subscribe(() => {
      this.translate.get('RESPUESTA').subscribe((translatedText: string) => {
        this.respuestaPlaceholder = translatedText;
      });
    });
   }

  ngOnInit() {
    this.id = localStorage.getItem('uid');
    this.getQuestions();
  }

  async getQuestions() {
    const data = {
      id: localStorage.getItem('uid'),
    };
    this.wallet.getQuestionAnswersByUser(data).subscribe((res: any) => {
      console.log(res);

      if (res.length) {
        this.questionsR[0].id = res[0].Id;
        this.questionsR[1].id = res[1].Id;
        this.questionsR[2].id = res[2].Id;
         // Traducir las preguntas
         this.questions = res.map(q => {
          const preguntaTraducida = this.traducirPregunta(q.Question.Description);
          console.log("Pregunta original:", q.Question.Description);
          console.log("Pregunta traducida:", preguntaTraducida);
  
          return {
            Id: q.Id,
            Question: preguntaTraducida, // Usar la pregunta traducida
            Answer: q.Answer // Respuesta guardada
          };
        });
  
        // Imprimir las preguntas traducidas por consola
        console.log("Preguntas traducidas:", this.questions);
      }
    }, error => {
      console.log(error);
      this.util.presentToast(error?.error?.error);
    });
  }

  validateAnswers() {
    let valid = true;

    this.questionsR.forEach((question, index) => {
      if (question.answer === '' || !this.validateAnswer(question)) {
        this.questionsR[index].error = true;
        valid = false;
      } else {
        this.questionsR[index].error = false;
      }
    });

    if (valid) {
      //this.util.presentToast('Respuestas correctas');
      this.translate.get('RESPUESTAS_CORRECTA').subscribe((translatedText: string) => {
        this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
      });

      this.pinConfirmed = true;
    } else {
      //this.util.presentToast('Respuestas incorrectas. Intenta nuevamente.');
      this.translate.get('RESPUESTAS_INCORRECTA').subscribe((translatedText: string) => {
        this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
      });
    }
  }

  validateAnswer(question) {
    const storedQuestion = this.questions.find(q => q.Id === question.id);
    return storedQuestion && storedQuestion.Answer.toLowerCase() === question.answer.toLowerCase();
  }

  addC(value) {
    if (this.pinPhase === 1 && this.pin.length < 6) {
      this.pin = this.pin + value;
      if (this.pin.length === 6) {
        this.pinPhase = 2; // Cambia a la fase de confirmación
      }
    } else if (this.pinPhase === 2 && this.confirmPin.length < 6) {
      this.confirmPin = this.confirmPin + value;
      if (this.confirmPin.length === 6) {
        this.comparePins(); // Compara los PINs al ingresar el segundo
      }
    }
  }
  
  deleteC() {
    if (this.pinPhase === 1 && this.pin.length > 0) {
      this.pin = this.pin.substring(0, this.pin.length - 1);
    } else if (this.pinPhase === 2 && this.confirmPin.length > 0) {
      this.confirmPin = this.confirmPin.substring(0, this.confirmPin.length - 1);
    }
  }
  

  async saveNewPin() {
    const data = {
      pin: this.pin,
      profileId: this.id
    };

    this.wallet.saveNewPin(data).subscribe((res: any) => {
      //this.util.presentToast('PIN restablecido exitosamente');
      this.translate.get('PIN_RESTABLECIDO').subscribe((translatedText: string) => {
        this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
      });
      this.dismiss();
    }, error => {
      this.util.presentToast(error?.error?.error);
    });
  }
  comparePins() {
    if (this.pin === this.confirmPin) {
      this.saveNewPin();
    } else {
      //this.util.presentToast('Los PINs no coinciden. Intenta nuevamente.');
      this.translate.get('PIN_NO_COINCIDEN').subscribe((translatedText: string) => {
        this.util.presentAlertSucces(translatedText); // Usar el mensaje traducido
      });
      this.pin = '';
      this.confirmPin = '';
      this.pinPhase = 1; // Reinicia la fase para ingresar el PIN nuevamente
    }
  }
  
  dismiss() {
    this.modalController.dismiss();
  }
  traducirPregunta(pregunta: string): string {
    switch (pregunta) {
      case "¿Cual es el nombre de tu escuela inicial?":
        return this.translate.instant('SCHOOL_NAME');
      case "¿Cual es tu apellido materno?":
        return this.translate.instant('MOTHER_LASTNAME');
      case "¿Cual es el nombre de tu primer mascota?":
        return this.translate.instant('FIRST_PET_NAME');
      default:
        return pregunta; // Si no hay traducción, devuelve la pregunta original
    }
  }
}
