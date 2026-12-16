
import os
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from models import db, User, StockItem, Order

load_dotenv()

basedir = os.path.abspath(os.path.dirname(__file__))

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(basedir, "printshop.db")
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "campus-print-secret-key")

CORS(app)
db.init_app(app)
jwt = JWTManager(app)

@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already exists"}), 400

    user = User(username=data["username"], email=data["email"])
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()
    return jsonify({"message": "Registration successful! Please login."}), 201

@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data["email"]).first()

    if not user or not user.check_password(data["password"]):
        return jsonify({"error": "Invalid email or password"}), 401

    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": {"id": user.id, "username": user.username, "role": user.role}
    })

@app.route("/profile", methods=["GET"])
@jwt_required()
def profile():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role
        }
    })

@app.route("/items", methods=["GET"])
def get_items():
    items = StockItem.query.all()
    result = []
    for item in items:
        result.append({
            "id": item.id,
            "name": item.name,
            "price": item.price,
            "quantity": item.quantity
        })
    return jsonify(result)

@app.route("/items", methods=["POST"])
@jwt_required()
def add_item():
    user = User.query.get(int(get_jwt_identity()))
    if user.role != "admin":
        return jsonify({"error": "Admins only"}), 403

    data = request.get_json()
    new_item = StockItem(
        name=data["name"],
        price=float(data["price"]),
        quantity=int(data["quantity"])
    )
    db.session.add(new_item)
    db.session.commit()
    return jsonify({"message": "Item added"}), 201

@app.route("/items/<int:id>", methods=["PATCH"])
@jwt_required()
def update_item(id):
    user = User.query.get(int(get_jwt_identity()))
    if user.role != "admin":
        return jsonify({"error": "Admins only"}), 403

    item = StockItem.query.get_or_404(id)
    data = request.get_json()
    if "quantity" in data:
        item.quantity = int(data["quantity"])
    if "price" in data:
        item.price = float(data["price"])

    db.session.commit()
    return jsonify({"message": "Item updated"})

@app.route("/items/<int:id>", methods=["DELETE"])
@jwt_required()
def delete_item(id):
    user = User.query.get(int(get_jwt_identity()))
    if user.role != "admin":
        return jsonify({"error": "Admins only"}), 403

    item = StockItem.query.get_or_404(id)
    db.session.delete(item)
    db.session.commit()
    return jsonify({"message": "Item deleted"})

@app.route("/orders", methods=["POST"])
@jwt_required()
def place_order():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    item = StockItem.query.get_or_404(data["item_id"])
    qty = int(data["quantity"])

    if qty > item.quantity:
        return jsonify({"error": "Not enough stock"}), 400

    item.quantity -= qty
    order = Order(
        user_id=user_id,
        item_id=item.id,
        quantity=qty,
        print_note=data.get("print_note", "")
    )
    db.session.add(order)
    db.session.commit()
    return jsonify({"message": "Order placed"}), 201

@app.route("/orders", methods=["GET"])
@jwt_required()
def get_orders():
    user = User.query.get(int(get_jwt_identity()))
    if user.role == "admin":
        orders = Order.query.all()
    else:
        orders = Order.query.filter_by(user_id=user.id).all()

    result = []
    for o in orders:
        result.append({
            "id": o.id,
            "customer": o.user.username,
            "item": o.item.name,
            "quantity": o.quantity,
            "print_note": o.print_note,
            "status": o.status
        })
    return jsonify(result)

@app.route("/orders/<int:id>", methods=["PATCH"])
@jwt_required()
def complete_order(id):
    user = User.query.get(int(get_jwt_identity()))
    if user.role != "admin":
        return jsonify({"error": "Admins only"}), 403

    order = Order.query.get_or_404(id)
    order.status = "Ready for Pickup"
    db.session.commit()
    return jsonify({"message": "Order is Ready for Pickup"})

with app.app_context():
    db.create_all()
    if not User.query.filter_by(email="admin@campus.com").first():
        admin = User(username="PrintAdmin", email="admin@campus.com", role="admin")
        admin.set_password("admin123")
        student = User(username="StudentUser", email="student@campus.com", role="customer")
        student.set_password("student123")
        item1 = StockItem(name="Plain Cotton T-Shirt", price=800, quantity=40)
        item2 = StockItem(name="Snapback Cap", price=500, quantity=25)
        item3 = StockItem(name="Roll-Up Event Banner", price=3500, quantity=10)
        db.session.add_all([admin, student, item1, item2, item3])
        db.session.commit()

if __name__ == "__main__":
    app.run(debug=True, port=5000)