import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { AccountDetails } from '../model/account.model';

@Injectable({
  providedIn: 'root'
})
export class AccountsService {

  private apiUrl = environment.backendHost + '/api';

  constructor(private http: HttpClient) {}

  // ===================== GET ACCOUNT =====================
  getAccount(accountId: string, page: number, size: number): Observable<AccountDetails> {
    return this.http.get<AccountDetails>(
      `${this.apiUrl}/accounts/${accountId}/pageOperations?page=${page}&size=${size}`
    );
  }

  // ===================== DEBIT =====================
  debit(accountId: string, amount: number, description: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/accounts/debit`,
      {
        id: accountId,              // ✅ OBLIGATOIRE (backend attend "id")
        montant: amount,
        description: description
      }
    );
  }

  // ===================== CREDIT =====================
  credit(accountId: string, amount: number, description: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/accounts/credit`,
      {
        compteId: accountId,        // ✅ OBLIGATOIRE (backend attend "compteId")
        montant: amount,
        description: description
      }
    );
  }

  // ===================== TRANSFER =====================
  transfer(source: string, destination: string, amount: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/accounts/transfer`,
      {
        compteSource: source,       // ✅ EXACT DTO
        compteDestination: destination,
        montant: amount
      }
    );
  }
  getAccountsByClient(clientId: number) {
    return this.http.get<any[]>(
      `${this.apiUrl}/clients/${clientId}/accounts`
    );
  }

}
