import {Pipe, PipeTransform} from '@angular/core';
import moment from 'moment';

@Pipe({name: 'formatDate'})
export class FormatDatePipe implements PipeTransform {
    transform(msgList: any[], msg: any): string {
      const currentMsgDate = moment(msg.CreatedAt).startOf('day');
  
      const firstMsgOfDay = msgList.find((message) => {
        const messageDate = moment(message.CreatedAt).startOf('day');
        return messageDate.isSame(currentMsgDate, 'day');
      });
  
      if (firstMsgOfDay === msg) {
        return currentMsgDate.format('DD/MM/yyyy');
      } else {
        return null;
      }
    }
}