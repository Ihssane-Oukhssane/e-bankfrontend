import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ClientService } from '../services/client.service';
import { Client } from '../model/client.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './clients.component.html',
})
export class ClientsComponent implements OnInit {
  clients!: Observable<Client[]>;
  searchformGroup!: FormGroup;
  editingClientId: number | null = null;
  editForm!: FormGroup;

  constructor(private clientService: ClientService, private fb: FormBuilder, private router: Router) {}

  ngOnInit(): void {
    this.searchformGroup = this.fb.group({ keyword: [''] });
    this.editForm = this.fb.group({ nom: [''], email: [''] });
    this.loadClients();
  }

  loadClients() {
    this.clients = this.clientService.getClients();
  }

  handleSearchClients() {
    const keyword = this.searchformGroup.value.keyword;
    this.clients = this.clientService.searchClients(keyword);
  }

  handleDeleteClient(client: Client) {
    if (confirm("Voulez-vous vraiment supprimer ce client ?")) {
      this.clientService.deleteClient(client.id).subscribe(() => this.loadClients());
    }
  }

  handleClientAccounts(client: Client) {
    this.router.navigate(['/client-accounts', client.id]);
  }

  trackByClientId(index: number, client: Client): number {
    return client.id;
  }

  startEdit(client: Client) {
    this.editingClientId = client.id;
    this.editForm.patchValue({ nom: client.nom, email: client.email });
  }

  saveEdit(client: Client) {
    const updatedClient: Client = this.editForm.value;
    this.clientService.updateClient(client.id, updatedClient).subscribe(() => {
      this.editingClientId = null;
      this.loadClients();
    });
  }

  cancelEdit() {
    this.editingClientId = null;
  }

  getNomControl(): FormControl {
    return this.editForm.get('nom') as FormControl;
  }

  getEmailControl(): FormControl {
    return this.editForm.get('email') as FormControl;
  }
}
