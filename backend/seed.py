from app import app
from models import db, User, StockItem

with app.app_context():
    db.drop_all()
    db.create_all()

    admin = User(username="PrintAdmin", email="admin@campus.com", role="admin")
    admin.set_password("admin123")

    student = User(username="StudentUser", email="student@campus.com", role="customer")
    student.set_password("student123")

    item1 = StockItem(name="Plain Cotton T-Shirt", price=800, quantity=40)
    item2 = StockItem(name="Snapback Cap", price=500, quantity=25)
    item3 = StockItem(name="Roll-Up Event Banner", price=3500, quantity=10)

    db.session.add_all([admin, student, item1, item2, item3])
    db.session.commit()
    print("Database seeded!")