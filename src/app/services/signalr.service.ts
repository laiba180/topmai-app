import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionState } from '@microsoft/signalr';
import { EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SignalRService {
  public hubConnection: HubConnection;
  public hubConnectionState: HubConnectionState;
  public emitter: EventEmitter<string> = new EventEmitter();
}
