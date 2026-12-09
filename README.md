# רישום נסיעות ברכב: גרסה דינמית

**הדף:** https://script.google.com/macros/s/AKfycbyCM0W4qMy372IJe3j7QSkGfxvJ2RGe9BuAYi_65gkQYbUYtBQ57-0W6VLOGf392vqf/exec

בגרסה הזו Google Apps Script מגיש את הדף עצמו (HtmlService) וכותב לגיליון **"רישום נסיעות - דינמי"** בתיקיית ה-Drive. אין דף סטטי, אין CORS ואין URL שצריך להדביק בקוד.

```
דפדפן --GET--> Apps Script (doGet מחזיר Index.html)
      --google.script.run.addTrip()--> appendRow --> Google Sheet
```

## הגדרה חד-פעמית

1. ב-https://script.google.com יוצרים **New project**.
2. מחליפים את התוכן של `Code.gs` בתוכן של `Code.gs` מהתיקייה הזו.
3. **+ > HTML**, נותנים לקובץ את השם `Index` בדיוק, ומדביקים את `Index.html`.
4. **Deploy > New deployment > Web app**, עם Execute as: **Me** ו-Who has access: **Anyone**.
5. מאשרים את ההרשאות. ה-URL של ה-Web app (שנגמר ב-`/exec`) הוא הדף שמשתפים.

## הערות

- אחרי כל שינוי מפרסמים גרסה חדשה: **Deploy > Manage deployments > Edit > New version**.
- Google מציגה פס עליון: "This application was created by a Google Apps Script user". זה מובנה ב-Apps Script.
- השם נשמר בדפדפן (localStorage) לפעם הבאה.
