$(document).ready(function () {

    $('.add-to-cart').click(function () {
        // alert("Hello");
        let id = $(this).data('id');
        let name = $(this).data('name');
        let price = $(this).data('price');
        console.log(id, name, price);

        let item = {
            id: id,
            name: name,
            price: price,
            qty: 1
        }

        let status = false;

        let itemData = localStorage.getItem("item-shops");
        let itemArray;
        if (itemData == null) {
            itemArray = [];
        } else {
            itemArray = JSON.parse(itemData);
        }

        $.each(itemArray, function (i, v) {
            console.log(v.id);
            if (id == v.id) {
                v.qty++;
                status = true;
            }

        })

        if (status == false) {
            itemArray.push(item);
        }

        let itemString = JSON.stringify(itemArray);
        localStorage.setItem('item-shops', itemString);

        count();
    })

    count();

    function count() {
        let itemData = localStorage.getItem('item-shops');
        if (itemData) {
            let itemArray = JSON.parse(itemData);
            let count = 0;
            $.each(itemArray, function (i, v) {
                if (itemArray != 0) {
                    count += Number(v.qty);
                    $('#count_item').text(count);
                } else {
                    $('#count_item').text('0');
                }
            })
        }
    }

    getData();
    function getData() {
        let itemData = localStorage.getItem('item-shops');
        if (itemData) {
            let itemArray = JSON.parse(itemData);
            let data = '';
            let n = 1;
            let total = 0;

            $.each(itemArray, function (i, v) {
                let id = v.id;
                let name = v.name;
                let price = v.price;
                let qty = v.qty;

                data += `<tr>
                            <td>${n++}</td>
                            <td>${name}</td>
                            <td>${price}</td>
                            <td>
                                <button class="btn btn-sm btn-outline-secondary min" data-index="${i}"> - </button>
                                ${qty}
                                <button class="btn btn-sm btn-outline-secondary max" data-index="${i}"> + </button>
                            </td>
                            <td>${price * qty}</td>
                        </tr>`;
                total += price * qty;
            })
            $('#tbody').html(data);

        }
    }

    $('#tbody').on('click', '.max', function(){
        let index = $(this).data('index');
        console.log(index);
        let itemData = localStorage.getItem('item-shops');
        if(itemData) {
            let itemArray = JSON.parse(itemData);

            $.each(itemArray, function(i,v){
                if(index == i) {
                    v.qty++;
                }
            })

            let itemString = JSON.stringify(itemArray);
            localStorage.setItem('item-shops', itemString);
            getData();
            count();
        }
    })

    $('#tbody').on('click', '.min', function () {
        let index = $(this).data('index');
        console.log(index);
        let itemData = localStorage.getItem('item-shops');
        if (itemData) {
            let itemArray = JSON.parse(itemData);

            $.each(itemArray, function (i, v) {
                if (index == i) {
                    v.qty--;
                    if (v.qty == 0) {
                        let ans = confirm('Are You Sure To Remove?');
                        if (ans) {
                            itemArray.splice(index,1);
                        } else {
                            v.qty = 1;
                        }
                    }
                }
            })

            let itemString = JSON.stringify(itemArray);
            localStorage.setItem('item-shops', itemString);
            getData();
            count();
        }
    })

    $('#order').click(function(){
        let ans = confirm('Are u sure to order now?');
        if (ans) {
            localStorage.clear('item-shops');
            window.location.href = 'index.html';
        }
    })

})