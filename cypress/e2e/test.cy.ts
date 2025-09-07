describe('Todo App E2E Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should show authentication page initially', () => {
    cy.contains('Mi Lista de Tareas');
    cy.contains('Iniciar Sesión');
    cy.contains('Registrarse');
  });

  it('should allow user registration', () => {
    // Click on register tab
    cy.contains('Registrarse').click();
    
    // Fill registration form
    cy.get('ion-input[placeholder="Nombre de usuario"] input').type('testuser');
    cy.get('ion-input[placeholder="Email"] input').type('test@example.com');
    cy.get('ion-input[placeholder*="Contraseña"] input').type('testpass123');
    
    // Submit form
    cy.get('ion-button[type="submit"]').click();
    
    // Should redirect to main app or show success
    cy.wait(2000); // Wait for Firebase response
  });

  it('should display todo list after authentication', () => {
    // Mock authentication by visiting home directly
    // Note: In real test, you'd authenticate first
    cy.visit('/home');
    
    // Should show todo interface
    cy.contains('Mi Lista de Tareas');
    cy.contains('Nueva Tarea');
    cy.contains('Todas');
    cy.contains('Pendientes');
    cy.contains('Completadas');
  });

  it('should allow creating a new todo', () => {
    cy.visit('/home');
    
    // Fill todo form
    cy.get('ion-input[placeholder="Título de la tarea"] input').type('Test Todo');
    cy.get('ion-textarea[placeholder="Descripción de la tarea"] textarea').type('This is a test todo');
    
    // Submit todo
    cy.contains('Agregar Tarea').click();
    
    // Should see the new todo in the list
    cy.contains('Test Todo');
    cy.contains('This is a test todo');
  });

  it('should filter todos by status', () => {
    cy.visit('/home');
    
    // Create a todo first
    cy.get('ion-input[placeholder="Título de la tarea"] input').type('Filter Test');
    cy.get('ion-textarea[placeholder="Descripción de la tarea"] textarea').type('Test filtering');
    cy.contains('Agregar Tarea').click();
    
    // Test filtering
    cy.contains('Pendientes').click();
    cy.contains('Filter Test').should('be.visible');
    
    // Complete the todo
    cy.get('ion-checkbox').first().click();
    
    // Switch to completed filter
    cy.contains('Completadas').click();
    cy.contains('Filter Test').should('be.visible');
    
    // Switch back to all
    cy.contains('Todas').click();
    cy.contains('Filter Test').should('be.visible');
  });

  it('should allow editing todos', () => {
    cy.visit('/home');
    
    // Create a todo first
    cy.get('ion-input[placeholder="Título de la tarea"] input').type('Edit Test');
    cy.get('ion-textarea[placeholder="Descripción de la tarea"] textarea').type('Original description');
    cy.contains('Agregar Tarea').click();
    
    // Edit the todo
    cy.contains('Editar').click();
    cy.get('ion-input.edit-title input').clear().type('Edited Title');
    cy.get('ion-textarea.edit-description textarea').clear().type('Edited description');
    cy.contains('Guardar').click();
    
    // Verify changes
    cy.contains('Edited Title');
    cy.contains('Edited description');
  });

  it('should allow deleting todos', () => {
    cy.visit('/home');
    
    // Create a todo first
    cy.get('ion-input[placeholder="Título de la tarea"] input').type('Delete Test');
    cy.get('ion-textarea[placeholder="Descripción de la tarea"] textarea').type('Will be deleted');
    cy.contains('Agregar Tarea').click();
    
    // Delete the todo
    cy.contains('Eliminar').click();
    
    // Verify it's gone
    cy.contains('Delete Test').should('not.exist');
  });

  // Note: Camera and GPS tests require device capabilities
  // These would fail in browser testing but work in device testing
  it('should show device capability buttons', () => {
    cy.visit('/home');
    
    // Should show camera and location buttons in todo form
    cy.contains('Tomar Foto');
    cy.contains('Obtener Ubicación');
    
    // Should show sync and import buttons in header
    cy.get('ion-button[title*="Sincronizar"]').should('exist');
    cy.get('ion-button[title*="Importar"]').should('exist');
  });

  it('should test API import functionality', () => {
    cy.visit('/home');
    
    // Click import button
    cy.get('ion-button[title*="Importar"]').click();
    
    // Should show loading and then imported todos
    cy.wait(3000);
    
    // Should see imported todos (from JSONPlaceholder)
    cy.contains('importadas', { timeout: 10000 });
  });
});