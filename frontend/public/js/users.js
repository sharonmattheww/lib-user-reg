const API_BASE = '/api/users';

const msg = document.getElementById('msg');
const regForm = document.getElementById('regForm');
const usersBody = document.getElementById('usersBody');
const refreshBtn = document.getElementById('refreshBtn');

async function loadUsers() {
  const res = await fetch(API_BASE);
  const data = await res.json();
  usersBody.innerHTML = '';
  data.forEach((u, idx) => {
    const tr = document.createElement('tr');
    tr.className = 'border-b';
    tr.innerHTML = `
      <td class="p-2">${u.id}</td>
      <td class="p-2">
        ${u.profile_picture ? `<img src="${u.profile_picture}" class="w-10 h-10 rounded-full object-cover" />` : '—'}
      </td>
      <td class="p-2"><input data-id="${u.id}" data-field="name" class="border rounded px-2 py-1 w-44" value="${u.name || ''}"></td>
      <td class="p-2"><input data-id="${u.id}" data-field="email" class="border rounded px-2 py-1 w-56" value="${u.email || ''}"></td>
      <td class="p-2"><input data-id="${u.id}" data-field="phone" class="border rounded px-2 py-1 w-36" value="${u.phone || ''}"></td>
      <td class="p-2 flex gap-2">
        <label class="border rounded px-2 py-1 cursor-pointer">
          Change Picture
          <input type="file" class="hidden" data-id="${u.id}" data-field="profilePicture" accept="image/*">
        </label>
        <button class="border rounded px-2 py-1" onclick="updateUser(${u.id})">Save</button>
        <button class="border rounded px-2 py-1 text-red-600" onclick="deleteUser(${u.id})">Delete</button>
      </td>
    `;
    usersBody.appendChild(tr);
  });
}

refreshBtn.addEventListener('click', loadUsers);

regForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(regForm);
  try {
    const res = await fetch(API_BASE, {
      method: 'POST',
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed');
    msg.textContent = 'Registered successfully! Confirmation email sent.';
    msg.className = 'text-green-600 text-sm';
    regForm.reset();
    loadUsers();
  } catch (err) {
    msg.textContent = err.message;
    msg.className = 'text-red-600 text-sm';
  }
});

async function updateUser(id) {
  const row = [...document.querySelectorAll('#usersBody tr')].find(tr => tr.querySelector('td').textContent == id);
  const inputs = row.querySelectorAll('input[data-id="' + id + '"]');
  const formData = new FormData();
  inputs.forEach(inp => {
    if (inp.dataset.field === 'profilePicture') {
      if (inp.files && inp.files[0]) formData.append('profilePicture', inp.files[0]);
    } else {
      formData.append(inp.dataset.field, inp.value);
    }
  });
  const res = await fetch(`${API_BASE}/${id}`, { method: 'PUT', body: formData });
  const data = await res.json();
  if (!res.ok) {
    alert(data.message || 'Update failed');
    return;
  }
  await loadUsers();
}
window.updateUser = updateUser;

async function deleteUser(id) {
  if (!confirm('Delete this user?')) return;
  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
  const data = await res.json();
  if (!res.ok) {
    alert(data.message || 'Delete failed');
    return;
  }
  await loadUsers();
}
window.deleteUser = deleteUser;

// initial load
loadUsers();
