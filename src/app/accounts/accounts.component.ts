import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountsService } from '../services/accounts.service';
import { AccountDetails } from '../model/account.model';

@Component({
  selector: 'app-accounts',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './accounts.component.html',
})
export class AccountsComponent implements OnInit {
  accountFormGroup!: FormGroup;
  operationsFormGroup!: FormGroup;
  currentPage: number = 0;
  pageSize: number = 5;

  accountDetails: AccountDetails | null = null;
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private accountsService: AccountsService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('🏁 AccountsComponent initialized');

    this.accountFormGroup = this.fb.group({
      accountId: ['', Validators.required]
    });

    this.operationsFormGroup = this.fb.group({
      operationType: ['DEBIT', Validators.required],
      amount: [0, [Validators.required, Validators.min(1)]],
      description: ['', Validators.required],
      accountDestination: ['']
    });

    const accountId = this.route.snapshot.paramMap.get('accountId');
    console.log('💳 Account ID from route:', accountId);

    if (accountId) {
      this.accountFormGroup.patchValue({ accountId: accountId });
      this.handleSearchAccount();
    }
  }

  handleSearchAccount() {
    const accountId = this.accountFormGroup.value.accountId;
    console.log('🔍 Searching for account:', accountId);

    this.errorMessage = '';
    this.loading = true;

    this.accountsService
      .getAccount(accountId, this.currentPage, this.pageSize)
      .subscribe({
        next: (data) => {
          console.log('✅ Account data loaded:', data);
          this.accountDetails = data;
          this.loading = false;
        },
        error: (err) => {
          console.error('❌ Error loading account:', err);
          this.errorMessage = err.error?.message || 'Compte introuvable';
          this.loading = false;

          if (err.status === 401) {
            console.log('🚪 Token expired, redirecting to login');
            this.router.navigate(['/login']);
          }
        }
      });
  }

  gotoPage(page: number) {
    this.currentPage = page;
    this.handleSearchAccount();
  }

  handleAccountOperation() {
    const accountId = this.accountFormGroup.value.accountId;
    const operationType = this.operationsFormGroup.value.operationType;
    const amount = this.operationsFormGroup.value.amount;
    const description = this.operationsFormGroup.value.description;
    const accountDestination = this.operationsFormGroup.value.accountDestination;

    if (operationType === 'DEBIT') {
      this.accountsService.debit(accountId, amount, description).subscribe({
        next: () => {
          alert('Débit effectué avec succès');
          this.operationsFormGroup.reset({ operationType: 'DEBIT' });
          this.handleSearchAccount();
        },
        error: (err) => alert('Erreur: ' + err.error?.message)
      });
    } else if (operationType === 'CREDIT') {
      this.accountsService.credit(accountId, amount, description).subscribe({
        next: () => {
          alert('Crédit effectué avec succès');
          this.operationsFormGroup.reset({ operationType: 'DEBIT' });
          this.handleSearchAccount();
        },
        error: (err) => alert('Erreur: ' + err.error?.message)
      });
    } else if (operationType === 'TRANSFER') {
      if (!accountDestination) {
        alert('Veuillez saisir le compte de destination');
        return;
      }
      this.accountsService.transfer(accountId, accountDestination, amount).subscribe({
        next: () => {
          alert('Virement effectué avec succès');
          this.operationsFormGroup.reset({ operationType: 'DEBIT' });
          this.handleSearchAccount();
        },
        error: (err) => alert('Erreur: ' + err.error?.message)
      });
    }
  }
}
