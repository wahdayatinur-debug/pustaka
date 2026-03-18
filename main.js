// Do your work here...
console.log('Hello, world!');
document.addEventListener('DOMContentLoaded', function () {
  const books = [];
  const RENDER_EVENT = 'render-book';
  const STORAGE_KEY = 'BOOKSHELF_APP';

  const bookForm = document.getElementById('bookForm');
  const searchBookForm = document.getElementById('searchBook');
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');

  // --- Utility & Storage Functions ---

  function isStorageExist() {
    if (typeof (Storage) === undefined) {
      alert('Browser kamu tidak mendukung local storage');
      return false;
    }
    return true;
  }

  function saveData() {
    if (isStorageExist()) {
      const parsed = JSON.stringify(books);
      localStorage.setItem(STORAGE_KEY, parsed);
      document.dispatchEvent(new Event(RENDER_EVENT));
    }
  }
    const checkbox = document.getElementById('bookFormIsComplete');
    const submitSpan = document.querySelector('#bookFormSubmit span');

    checkbox.addEventListener('change', function() {
        if (this.checked) {
            submitSpan.innerText = 'Selesai dibaca';
        } else {
            submitSpan.innerText = 'Belum selesai dibaca';
  }
});

  function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    let data = JSON.parse(serializedData);

    if (data !== null) {
      for (const book of data) {
        books.push(book);
      }
    }
    document.dispatchEvent(new Event(RENDER_EVENT));
  }

  function generateId() {
    return +new Date(); // Kriteria Wajib 2: Timestamp unik
  }

  // --- Logic Functions ---

  function addBook() {
    const title = document.getElementById('bookFormTitle').value;
    const author = document.getElementById('bookFormAuthor').value;
    const year = Number(document.getElementById('bookFormYear').value); // Kriteria Wajib 2: Year bertipe number
    const isComplete = document.getElementById('bookFormIsComplete').checked;

    const bookObject = {
      id: generateId(),
      title,
      author,
      year,
      isComplete
    };

    books.push(bookObject);
    saveData();
  }

  function toggleBookStatus(bookId) {
    const bookTarget = books.find(book => book.id === bookId);
    if (bookTarget == null) return;

    bookTarget.isComplete = !bookTarget.isComplete;
    saveData();
  }

  function removeBook(bookId) {
    const bookIndex = books.findIndex(book => book.id === bookId);
    if (bookIndex === -1) return;

    const confirmDelete = confirm(`Apakah Anda yakin ingin menghapus buku "${books[bookIndex].title}"?`);
    if (confirmDelete) {
      books.splice(bookIndex, 1);
      saveData();
    }
  }

  // Kriteria Opsional 2: Fitur Edit Buku
  function editBook(bookId) {
    const bookTarget = books.find(book => book.id === bookId);
    if (bookTarget == null) return;

    const newTitle = prompt('Masukkan Judul Baru:', bookTarget.title);
    const newAuthor = prompt('Masukkan Penulis Baru:', bookTarget.author);
    const newYear = prompt('Masukkan Tahun Baru:', bookTarget.year);

    if (newTitle && newAuthor && newYear) {
      bookTarget.title = newTitle;
      bookTarget.author = newAuthor;
      bookTarget.year = Number(newYear);
      saveData();
    }
  }

  // --- DOM Element Generator ---

  function createBookElement(bookObject) {
    const { id, title, author, year, isComplete } = bookObject;

    const container = document.createElement('div');
    container.setAttribute('data-bookid', id);
    container.setAttribute('data-testid', 'bookItem');

    const titleElement = document.createElement('h3');
    titleElement.setAttribute('data-testid', 'bookItemTitle');
    titleElement.innerText = title;

    const authorElement = document.createElement('p');
    authorElement.setAttribute('data-testid', 'bookItemAuthor');
    authorElement.innerText = `Penulis: ${author}`;

    const yearElement = document.createElement('p');
    yearElement.setAttribute('data-testid', 'bookItemYear');
    yearElement.innerText = `Tahun: ${year}`;

    const buttonContainer = document.createElement('div');

    // Tombol Pindah Rak (Kriteria Wajib 4)
    const statusButton = document.createElement('button');
    statusButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
    statusButton.innerText = isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
    statusButton.addEventListener('click', () => toggleBookStatus(id));

    // Tombol Hapus (Kriteria Wajib 5)
    const deleteButton = document.createElement('button');
    deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
    deleteButton.innerText = 'Hapus Buku';
    deleteButton.addEventListener('click', () => removeBook(id));

    // Tombol Edit (Kriteria Opsional 2)
    const editButton = document.createElement('button');
    editButton.setAttribute('data-testid', 'bookItemEditButton');
    editButton.innerText = 'Edit Buku';
    editButton.addEventListener('click', () => editBook(id));

    buttonContainer.append(statusButton, deleteButton, editButton);
    container.append(titleElement, authorElement, yearElement, buttonContainer);

    return container;
  }

  // --- Events ---

  bookForm.addEventListener('submit', function (event) {
    event.preventDefault();
    addBook();
    bookForm.reset();
  });

  // Kriteria Opsional 1: Fitur Pencarian Buku
  searchBookForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase();
    
    // Kita lakukan render ulang dengan filter
    renderBooks(searchTitle);
  });

  function renderBooks(filterText = '') {
    incompleteBookList.innerHTML = '';
    completeBookList.innerHTML = '';

    for (const book of books) {
      // Filter pencarian jika ada input
      if (filterText && !book.title.toLowerCase().includes(filterText)) {
        continue;
      }

      const bookElement = createBookElement(book);
      // Kriteria Wajib 3: Memisahkan ke dua rak berbeda
      if (book.isComplete) {
        completeBookList.append(bookElement);
      } else {
        incompleteBookList.append(bookElement);
      }
    }
  }

  document.addEventListener(RENDER_EVENT, function () {
    renderBooks();
  });

  // Load awal data
  if (isStorageExist()) {
    loadDataFromStorage();
  }
});