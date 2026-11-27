// Adactin dd/mm/yyyy format mein date leta hai
// Hardcoded dates purani ho jati hain, is liye aaj ki date se aage ki date banate hain

export function getFutureDate(daysFromToday) {
    const date = new Date();
    date.setDate(date.getDate() + daysFromToday);

    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();

    return `${dd}/${mm}/${yyyy}`;
}
