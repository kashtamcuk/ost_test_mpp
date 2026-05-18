// ==========================================
// МОДУЛЬ ІНТЕРАКТИВНОГО КАЛЬКУЛЯТОРА ТА РАХУНКІВ
// ==========================================

// Ініціалізація базових тарифів у пам'яті, якщо вони ще не задані
if (!localStorage.getItem('tariff_ukraine')) localStorage.setItem('tariff_ukraine', '25');
if (!localStorage.getItem('tariff_europe')) localStorage.setItem('tariff_europe', '45');
if (!localStorage.getItem('tariff_weight')) localStorage.setItem('tariff_weight', '12');

document.addEventListener("DOMContentLoaded", function() {
    const calcForm = document.getElementById('logistics-calc');
    if (calcForm) {
        // Автоматично перераховувати вартість при будь-якій зміні у формі
        calcForm.addEventListener('input', calculateCost);
    }
});

function calculateCost() {
    const distance = parseFloat(document.getElementById('distance').value) || 0;
    const weight = parseFloat(document.getElementById('weight').value) || 0;
    const type = document.getElementById('route-type').value; 
    const ecoStandard = document.getElementById('eco-standard') ? document.getElementById('eco-standard').value : 'euro6';

    if (distance === 0 || weight === 0) {
        document.getElementById('total-price').innerText = '0';
        return;
    }

    // Беремо актуальні тарифи з нашої CMS (localStorage)
    let baseTariff = type === 'ukraine' 
        ? parseFloat(localStorage.getItem('tariff_ukraine')) 
        : parseFloat(localStorage.getItem('tariff_europe'));

    // Якщо рейс міжнародний (в Італію/ЄС) і тягач старішого стандарту Euro 5, 
    // додаємо +5 грн/км через вищі європейські збори за дороги. Euro 6 — екологічний і дешевший.
    if (type === 'europe' && ecoStandard === 'euro5') {
        baseTariff += 5; 
    }

    let cost = distance * baseTariff;
    
    // Додаємо вартість за тоннаж вантажу
    const weightTariff = parseFloat(localStorage.getItem('tariff_weight'));
    cost += weight * weightTariff;

    // Автоматична знижка 10% для авторизованих користувачів (Вимога №4 ТЗ)
    const discountInfo = document.getElementById('discount-info');
    if (localStorage.getItem('userName')) {
        cost = cost * 0.9;
        if (discountInfo) discountInfo.style.display = 'block';
    } else {
        if (discountInfo) discountInfo.style.display = 'none';
    }

    // Вивід результату з красивим форматуванням чисел
    document.getElementById('total-price').innerText = Math.round(cost).toLocaleString();
}

// Формування друкованого бланку рахунку-фактури
function generateInvoice() {
    const distance = document.getElementById('distance').value;
    const weight = document.getElementById('weight').value;
    const totalPrice = document.getElementById('total-price').innerText;
    const routeType = document.getElementById('route-type').value === 'ukraine' ? 'Внутрішнє перевезення по Україні' : 'Міжнародний рейс (Україна — Італія / ЄС)';
    const user = localStorage.getItem('userName') || "Приватна особа (Гість)";
    const eco = document.getElementById('eco-standard') ? document.getElementById('eco-standard').options[document.getElementById('eco-standard').selectedIndex].text : 'Магістральний тягач Euro 6';

    if (!distance || !weight || totalPrice == "0") {
        alert("Будь ласка, заповніть параметри калькулятора для формування рахунку!");
        return;
    }

    // Створюємо нове вікно для бланку друку
    const invoiceWindow = window.open('', '_blank');
    invoiceWindow.document.write(`
        <html>
        <head>
            <title>Рахунок-фактура МПП ТРЕЙД</title>
            <style>
                body { font-family: 'Arial', sans-serif; padding: 30px; color: #333; line-height: 1.5; }
                .invoice-box { max-width: 850px; margin: auto; border: 1px solid #ddd; padding: 30px; box-shadow: 0 0 10px rgba(0,0,0,0.05); }
                .header-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                .logo-area { font-size: 24px; font-weight: bold; color: #002147; }
                .title-area { text-align: right; font-size: 26px; color: #ff5722; font-weight: bold; }
                .info-section { width: 100%; margin: 20px 0; border-top: 2px solid #002147; padding-top: 15px; }
                .info-cell { width: 50%; vertical-align: top; font-size: 14px; }
                table.items-table { width: 100%; border-collapse: collapse; margin-top: 30px; }
                table.items-table th { background: #002147; color: white; padding: 12px; font-size: 14px; text-align: left; }
                table.items-table td { padding: 12px; border: 1px solid #ddd; font-size: 14px; }
                .total-box { text-align: right; margin-top: 30px; font-size: 22px; font-weight: bold; color: #002147; }
                .footer-note { margin-top: 50px; font-size: 12px; color: #777; text-align: center; border-top: 1px dashed #ddd; padding-top: 15px; }
                .btn-print { background: #ff5722; color: white; border: none; padding: 12px 25px; font-weight: bold; cursor: pointer; border-radius: 5px; margin-top: 20px; font-size: 16px; }
                @media print { .btn-print { display: none; } }
            </style>
        </head>
        <body>
            <div class="invoice-box">
                <table class="header-table">
                    <tr>
                        <td class="logo-area">МПП «ТРЕЙД»<br><span style="font-size:12px; color:#ff5722; font-weight:bold;">НАДІЙНИЙ ПАРТНЕР У ЛОГІСТИЦІ</span></td>
                        <td class="title-area">РАХУНОК-ФАКТУРА<br><span style="font-size:14px; color:#333; font-weight:normal;">№ ТР-${Math.floor(Math.random() * 9000) + 1000} від 18.05.2026</span></td>
                    </tr>
                </table>

                <table class="info-section">
                    <tr>
                        <td class="info-cell">
                            <strong>ПОСТАЧАЛЬНИК (ВИКОНАВЕЦЬ):</strong><br>
                            МАЛЕ ПРИВАТНЕ ПІДПРИЄМСТВО "ТРЕЙД"<br>
                            Код ЄДРПОУ: 23953760<br>
                            ІПН: 239537613214 (Платник ПДВ)<br>
                            Адреса: Львівська обл., м. Новий Розділ, проспект Шевченка, 25<br>
                            Email: info@mpp-trade.com.ua
                        </td>
                        <td class="info-cell">
                            <strong>ЗАМОВНИК:</strong><br>
                            Акаунт користувача: <strong>${user}</strong><br>
                            Статус: Зареєстрований контрагент<br>
                            Договір: Публічна оферта на транспортно-експедиторські послуги
                        </td>
                    </tr>
                </table>

                <table class="items-table">
                    <thead>
                        <tr>
                            <th>Найменування послуги / Специфікація рейсу</th>
                            <th>Об'єм / Відстань</th>
                            <th>Вага вантажу</th>
                            <th>Всього (UAH)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>${routeType}<br><small>Транспортний засіб: ${eco} (DAF/Volvo)</small></td>
                            <td>${distance} км</td>
                            <td>${weight} тонн</td>
                            <td><strong>${totalPrice} ₴</strong></td>
                        </tr>
                    </tbody>
                </table>

                <div class="total-box">Усього до сплати: ${totalPrice} грн.</div>
                
                <div style="text-align:right;">
                    <button class="btn-print" onclick="window.print()">Роздрукувати рахунок / Зберегти в PDF</button>
                </div>

                <div class="footer-note">
                    Рахунок дійсний до оплати протягом 3-х банківських днів. <br>
                    МПП «ТРЕЙД» — 28 років на ринку логістики. Керівник: Томченко О. К.
                </div>
            </div>
        </body>
        </html>
    `);
}